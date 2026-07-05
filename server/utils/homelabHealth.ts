import { Client } from 'ssh2'
import type { HomelabService, ServiceStatus } from '#shared/types/database'

export interface HomelabSshConfig {
  host: string
  port: number
  username: string
  privateKey: string
}

export interface DockerContainer {
  name: string
  status: string
}

export interface ServiceHealthResult {
  id: string
  name: string
  containerName: string | null
  status: ServiceStatus
  dockerStatus: string | null
}

export interface HomelabHealthResult {
  configured: boolean
  sshReachable: boolean
  hubStatus: ServiceStatus
  summary: string
  checkedAt: string
  services: ServiceHealthResult[]
}

function parseDockerStatus(rawStatus: string): ServiceStatus {
  const status = rawStatus.toLowerCase()
  if (status.startsWith('up') && !status.includes('unhealthy')) return 'online'
  if (status.startsWith('up') && status.includes('unhealthy')) return 'degraded'
  if (status.includes('restarting') || status.includes('starting')) return 'degraded'
  return 'offline'
}

function resolveContainerName(service: HomelabService, containers: DockerContainer[]): DockerContainer | null {
  const explicit = service.container_name?.trim()
  if (explicit) {
    const match = containers.find(c => c.name === explicit || c.name.endsWith(`/${explicit}`))
    if (match) return match
  }

  const needle = service.name.trim().toLowerCase()
  if (!needle) return null

  return containers.find(c => c.name.toLowerCase().includes(needle)) ?? null
}

function execOverSsh(config: HomelabSshConfig, command: string, timeoutMs = 10_000): Promise<string> {
  return new Promise((resolve, reject) => {
    const conn = new Client()
    let settled = false

    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      conn.end()
      reject(new Error('SSH command timed out'))
    }, timeoutMs)

    conn
      .on('ready', () => {
        conn.exec(command, (error, stream) => {
          if (error) {
            clearTimeout(timer)
            settled = true
            conn.end()
            reject(error)
            return
          }

          let stdout = ''
          let stderr = ''

          stream
            .on('close', (code) => {
              clearTimeout(timer)
              settled = true
              conn.end()
              if (code === 0) resolve(stdout.trim())
              else reject(new Error(stderr.trim() || `SSH command failed with code ${code}`))
            })
            .on('data', (chunk: Buffer) => { stdout += chunk.toString() })
            .stderr.on('data', (chunk: Buffer) => { stderr += chunk.toString() })
        })
      })
      .on('error', (error) => {
        clearTimeout(timer)
        if (settled) return
        settled = true
        reject(error)
      })
      .connect({
        host: config.host,
        port: config.port,
        username: config.username,
        privateKey: config.privateKey,
        readyTimeout: timeoutMs,
      })
  })
}

export async function fetchDockerContainers(config: HomelabSshConfig): Promise<DockerContainer[]> {
  const output = await execOverSsh(
    config,
    'docker ps -a --format "{{.Names}}\t{{.Status}}"',
  )

  if (!output) return []

  return output
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, ...statusParts] = line.split('\t')
      return {
        name: name ?? '',
        status: statusParts.join('\t') || 'unknown',
      }
    })
    .filter(entry => entry.name)
}

export function evaluateHomelabHealth(
  services: HomelabService[],
  containers: DockerContainer[],
  sshReachable: boolean,
  configured: boolean,
): HomelabHealthResult {
  const checkedAt = new Date().toISOString()

  if (!configured) {
    return {
      configured: false,
      sshReachable: false,
      hubStatus: 'unknown',
      summary: 'Monitoring not configured',
      checkedAt,
      services: [],
    }
  }

  if (!sshReachable) {
    return {
      configured: true,
      sshReachable: false,
      hubStatus: 'offline',
      summary: 'Server unreachable',
      checkedAt,
      services: services.map(service => ({
        id: service.id,
        name: service.name,
        containerName: service.container_name ?? null,
        status: 'offline' as const,
        dockerStatus: null,
      })),
    }
  }

  if (!services.length) {
    return {
      configured: true,
      sshReachable: true,
      hubStatus: 'unknown',
      summary: 'No services configured',
      checkedAt,
      services: [],
    }
  }

  const serviceResults = services.map((service) => {
    const match = resolveContainerName(service, containers)
    const status = match ? parseDockerStatus(match.status) : 'offline'
    return {
      id: service.id,
      name: service.name,
      containerName: match?.name ?? service.container_name ?? null,
      status,
      dockerStatus: match?.status ?? null,
    }
  })

  const onlineCount = serviceResults.filter(s => s.status === 'online').length
  const degradedCount = serviceResults.filter(s => s.status === 'degraded').length
  const total = serviceResults.length

  let hubStatus: ServiceStatus = 'offline'
  if (onlineCount === total) hubStatus = 'online'
  else if (onlineCount + degradedCount > 0) hubStatus = 'degraded'

  const summary = hubStatus === 'online'
    ? `${onlineCount}/${total} services up`
    : `${onlineCount}/${total} services up`

  return {
    configured: true,
    sshReachable: true,
    hubStatus,
    summary,
    checkedAt,
    services: serviceResults,
  }
}

export async function checkHomelabHealth(
  sshConfig: HomelabSshConfig | null,
  services: HomelabService[],
): Promise<HomelabHealthResult> {
  if (!sshConfig) {
    return evaluateHomelabHealth(services, [], false, false)
  }

  try {
    const containers = await fetchDockerContainers(sshConfig)
    return evaluateHomelabHealth(services, containers, true, true)
  }
  catch {
    return evaluateHomelabHealth(services, [], false, true)
  }
}
