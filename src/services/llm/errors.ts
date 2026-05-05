export interface FriendlyError {
  title: string
  message: string
  action?: string
}

function isNetworkError(err: Error): boolean {
  const msg = err.message.toLowerCase()
  return (
    msg.includes('fetch') ||
    msg.includes('network') ||
    msg.includes('cors') ||
    msg.includes('failed to fetch') ||
    msg.includes('abort') ||
    msg.includes('timeout')
  )
}

function isApiKeyError(status: number, msg: string): boolean {
  const lower = msg.toLowerCase()
  return status === 401 || status === 403 || lower.includes('api key') || lower.includes('unauthorized') || lower.includes('authentication')
}

function isRateLimitError(status: number): boolean {
  return status === 429
}

function isServerError(status: number): boolean {
  return status >= 500
}

function isModelNotFound(msg: string): boolean {
  const lower = msg.toLowerCase()
  return lower.includes('model') && (lower.includes('not found') || lower.includes('does not exist') || lower.includes('unavailable'))
}

function extractHttpStatus(msg: string): number | null {
  const match = msg.match(/\b(\d{3})\b/)
  if (match) return parseInt(match[1], 10)
  return null
}

export function classifyLlmError(err: unknown, provider: string): FriendlyError {
  const error = err instanceof Error ? err : new Error(String(err))
  const msg = error.message
  const status = extractHttpStatus(msg)

  if (msg.includes('Unsupported provider')) {
    return {
      title: '模型配置错误',
      message: `当前选择了不支持的模型提供商，请重新选择有效的模型。`,
      action: '请刷新页面或切换到 OpenAI / Anthropic / Moonshot 等支持的模型。',
    }
  }

  if (status && isApiKeyError(status, msg)) {
    return {
      title: 'API Key 无效',
      message: `${provider} 拒绝了你的 API Key，可能是 Key 已过期或被撤销。`,
      action: '请检查设置面板中的 API Key 是否正确，或前往服务商控制台重新生成。',
    }
  }

  if (status && isRateLimitError(status)) {
    return {
      title: '请求过于频繁',
      message: `${provider} 暂时限流，请稍后再试。`,
      action: '一般等待 30~60 秒后重试即可。如频繁出现，建议升级账户额度。',
    }
  }

  if (status && isServerError(status)) {
    return {
      title: `${provider} 服务暂时不可用`,
      message: `服务商返回了 ${status} 错误，可能是临时故障。`,
      action: '请稍等片刻后重试，或切换到其他模型提供商。',
    }
  }

  if (isModelNotFound(msg)) {
    return {
      title: '模型已下线或不可用',
      message: `你选择的模型可能已被服务商停用或更名。`,
      action: '请尝试切换为其他模型（如 gpt-4o、claude-sonnet 等）。',
    }
  }

  if (isNetworkError(error)) {
    return {
      title: '网络连接失败',
      message: '无法连接到模型服务商，请检查你的网络连接。',
      action: '如果你在中国大陆，可能需要开启网络代理工具（如 Clash、V2Ray）才能访问海外模型。',
    }
  }

  if (msg.includes('Invalid') && msg.includes('response')) {
    return {
      title: '模型返回格式异常',
      message: '模型没有按预期返回 JSON 格式的地点数据。',
      action: '这通常是临时问题，请重试一次。如果持续出现，建议切换其他模型。',
    }
  }

  if (msg.includes('JSON') || msg.includes('parse')) {
    return {
      title: '数据解析失败',
      message: '模型返回的内容无法解析为有效的地点列表。',
      action: '请重试。如持续失败，建议换用其他模型或简化攻略文本。',
    }
  }

  return {
    title: '地点提取失败',
    message: msg,
    action: '请检查网络连接和 API Key 后重试。',
  }
}

export function classifyMapError(err: unknown): FriendlyError {
  const msg = err instanceof Error ? err.message : String(err)
  const lower = msg.toLowerCase()

  if (lower.includes('key') || lower.includes('密钥') || lower.includes('授权')) {
    return {
      title: '高德地图 Key 无效',
      message: '高德地图初始化失败，可能是 Key 错误或安全密钥不匹配。',
      action: '请前往高德开放平台检查 Key 是否启用 JSAPI，并确认安全密钥已正确填写。',
    }
  }

  if (lower.includes('网络') || lower.includes('timeout') || lower.includes('fetch')) {
    return {
      title: '地图服务连接失败',
      message: '无法连接到高德地图服务，请检查网络。',
      action: '请确认网络畅通后重试。',
    }
  }

  return {
    title: '地图加载异常',
    message: msg || '地图初始化失败。',
    action: '请检查高德地图 Key 和安全密钥后刷新页面。',
  }
}

export function friendlyGeocodeError(failedNames: string[]): FriendlyError {
  if (failedNames.length === 0) {
    return {
      title: '地点坐标解析失败',
      message: '所有地点均无法获取坐标，地图无法渲染。',
      action: '请检查网络连接和高德地图 Key 是否有效，然后点击「生成」重试。',
    }
  }
  const names = failedNames.slice(0, 3).join('、')
  const more = failedNames.length > 3 ? `等 ${failedNames.length} 个地点` : ''
  return {
    title: '部分地点无法定位',
    message: `「${names}」${more}的坐标解析失败，导致无法生成完整路线。`,
    action: '你可以尝试修改地点名称（如把简称补全），或检查网络后重试。',
  }
}
