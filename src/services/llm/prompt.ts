export const extractionSchema = {
  name: 'location_extraction',
  schema: {
    type: 'object',
    properties: {
      locations: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            order: { type: 'integer' },
            day: { type: 'integer' },
            region: { type: 'string' },
          },
          required: ['name', 'order', 'day', 'region'],
          additionalProperties: false,
        },
      },
    },
    required: ['locations'],
    additionalProperties: false,
  },
}

export function buildExtractionPrompt(text: string): string {
  return `你是一个中文旅游攻略地点提取专家。

任务：从用户提供的旅游攻略文本中，提取所有明确提到的地点名称，并按原文出现顺序返回。

要求：
1. 仅提取正文中的地点，忽略标题、引言或概括性段落里的地点。
2. 如果两个相邻地点名称高度相似（如"篁岭"和"篁岭山下"），只保留第一个，丢弃后一个。
3. 每一天的行程必须从当天的第一个活动地点开始；如果某一天的正文没有明确起点，则该天的第一个地点默认为前一天的最后一个地点。
4. 每个地点必须包含：name（地点名称）、order（出现顺序，从1开始）、day（所属天数，从文本中推断；没有明确日期则统一填1）、region（城市或省份上下文，如"云南大理"）。
5. 输出必须且只能是 JSON，不要任何解释或 markdown 代码块标记。

攻略文本：
${text}`
}
