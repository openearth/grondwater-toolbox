// The calculation services answer with folders of result layers:
// [{ folder, contents: [{ folder, contents }, { layer, name, url }] }].

function parseFolder (folder, parentId = '') {
  const id = parentId ? `${parentId}-${folder.folder}` : folder.folder

  return {
    id: `folder-${id}`,
    name: folder.folder,
    children: folder.contents.map(item => item.folder && item.contents
      ? parseFolder(item, id)
      : { id: item.layer, name: item.name, layer: item.layer, url: item.url }),
  }
}

// Folder tree for the results list.
export function parseLayersStructure (folders) {
  return folders.map(folder => parseFolder(folder))
}

// All layers of the tree in order, without the folders.
export function flattenLayers (nodes) {
  return nodes.flatMap(node => node.children ? flattenLayers(node.children) : [node])
}
