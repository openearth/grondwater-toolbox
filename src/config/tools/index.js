import abstraction from './abstraction.json'
import brl from './brl.json'
import dig from './dig.json'
import drainage from './drainage.json'

// Same order as the old available-configs.json; the first tool is the fallback.
export const tools = [abstraction, drainage, brl, dig]

export const toolIds = tools.map(tool => tool.id)

export function getToolConfig (id) {
  return tools.find(tool => tool.id === id) ?? tools[0]
}
