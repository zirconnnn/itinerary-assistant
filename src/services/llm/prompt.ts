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
1. 仅提取原文中明确出现的地点，禁止编造、禁止推断。
2. 每个地点必须包含：name（地点名称）、order（出现顺序，从1开始）、day（所属天数，从文本中推断；没有明确日期则统一填1）、region（城市或省份上下文，如"云南大理"）。
3. 输出必须且只能是 JSON，不要任何解释或 markdown 代码块标记。

攻略文本：
${text}`
}
