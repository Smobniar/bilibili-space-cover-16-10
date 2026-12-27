import { defineComponentMetadata } from '@/components/define'
import { mutationObserve } from '@/core/observer'

/** 目标封面宽高比 (16:10) */
const coverAspectRatio = 10 / 16

/** 个人空间中标准视频卡片的封面图片 */
const imageSelector = '.space-main .bili-video-card__cover img'

/**
 * 将封面图 CDN 参数中的高度改为 16:10 对应的高度, 保留宽度与其他参数.
 * 例如 `@672w_378h_1c.webp` -> `@672w_420h_1c.webp`
 */
const to16By10Url = (url: string) => {
  const at = url.lastIndexOf('@')
  if (at === -1) {
    return url
  }
  const params = url.slice(at + 1)
  const replaced = params.replace(
    /(\d+)w_(\d+)h/,
    (_, width: string) => `${width}w_${Math.round(Number(width) * coverAspectRatio)}h`,
  )
  return replaced === params ? url : `${url.slice(0, at + 1)}${replaced}`
}

let observer: MutationObserver | undefined
/** 记录被改写的图片及其原始地址, 关闭组件时用于恢复 */
const originalSrcs = new Map<HTMLImageElement, string>()

const processImage = (img: HTMLImageElement) => {
  const src = img.getAttribute('src')
  if (src === null) {
    return
  }
  const target = to16By10Url(src)
  if (target === src) {
    return
  }
  const original = originalSrcs.get(img)
  // 页面重新赋值封面地址时, 更新记录的原始地址
  if (original === undefined || to16By10Url(original) !== src) {
    originalSrcs.set(img, src)
  }
  img.setAttribute('src', target)
}

const processNode = (node: Node) => {
  if (!(node instanceof Element)) {
    return
  }
  if (node.matches(imageSelector)) {
    processImage(node as HTMLImageElement)
    return
  }
  node.querySelectorAll<HTMLImageElement>(imageSelector).forEach(processImage)
}

const handleMutations: MutationCallback = records => {
  records.forEach(record => {
    if (record.type === 'attributes') {
      const { target } = record
      if (target instanceof HTMLImageElement && target.matches(imageSelector)) {
        processImage(target)
      }
      return
    }
    record.addedNodes.forEach(processNode)
  })
}

const stop = () => {
  observer?.disconnect()
  observer = undefined
  originalSrcs.forEach((src, img) => {
    if (img.getAttribute('src') !== src) {
      img.setAttribute('src', src)
    }
  })
  originalSrcs.clear()
}

const start = () => {
  stop()
  document.querySelectorAll<HTMLImageElement>(imageSelector).forEach(processImage)
  const [newObserver] = mutationObserve(
    [document.documentElement],
    {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['src'],
    },
    handleMutations,
  )
  observer = newObserver
}

export const component = defineComponentMetadata({
  name: 'spaceCover16By10',
  displayName: '个人空间封面 16:10',
  author: {
    name: 'UNDERMILKWOOD',
    link: 'https://space.bilibili.com/1721777',
  },
  tags: [componentsTags.style],
  urlInclude: [/^https:\/\/space\.bilibili\.com\//],
  instantStyles: [
    {
      name: 'spaceCover16By10',
      style: () => import('./space-cover-16-10.scss'),
    },
  ],
  entry: start,
  reload: start,
  unload: stop,
})
