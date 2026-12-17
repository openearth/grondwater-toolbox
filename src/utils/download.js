import FileSaver from 'file-saver'
import JSZip from 'jszip'

// Downloads `data` as `project-export_<date>.json`, like the old save-data-to-json.
export function saveJson (data) {
  const timestamp = new Date().toLocaleString().replace(' ', '_').replaceAll(':', '.')
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  FileSaver.saveAs(blob, `project-export_${timestamp}.json`)
}

// Downloads `layers.zip` with one `<name>.tiff` per file ({ name, data }).
export async function saveLayersZip (files) {
  const zip = new JSZip()
  for (const { name, data } of files) {
    zip.file(`${name}.tiff`, data, { binary: true })
  }
  const content = await zip.generateAsync({ type: 'blob' })
  FileSaver.saveAs(content, 'layers.zip')
}
