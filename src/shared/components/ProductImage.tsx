import { useState, type ImgHTMLAttributes } from 'react'

const fallbackImage = '/product-placeholder.svg'

export function ProductImage({ src, onError, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const [failedSource, setFailedSource] = useState<string | undefined>()
  const effectiveSource = src && failedSource !== src ? src : fallbackImage
  return <img {...props} src={effectiveSource} onError={(event) => {
    onError?.(event)
    if (src && src !== fallbackImage) setFailedSource(src)
  }} />
}
