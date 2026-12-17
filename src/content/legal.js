import { marked } from 'marked'
import legal from './legal.md?raw'

// The old app turned this file into HTML with markdown-loader, which uses marked.
export const legalHtml = marked.parse(legal)
