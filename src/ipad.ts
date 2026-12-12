declare global {
  interface Window {
    ReactNativeWebView?: {postMessage: (value: string) => void}
    pipLocal?: boolean
  }
}

const bridge = window.ReactNativeWebView
if (bridge) {
  const notify = (ready: boolean) => bridge.postMessage(JSON.stringify({type:'cache',ready}))
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/classroom-sw.js')
      .then(registration => {
        registration.installing?.addEventListener('statechange', event => {
          if ((event.target as ServiceWorker).state === 'redundant') notify(false)
        })
        return navigator.serviceWorker.ready
      }).then(() => notify(true)).catch(() => notify(false))
  } else notify(false)
}

export function askPip(prompt: string, signal: AbortSignal) {
  return new Promise<string>((resolve, reject) => {
    const id = crypto.randomUUID()
    const timer = setTimeout(() => finish('Pip timed out. Try a shorter question.'), 90000)
    function finish(error?: string, answer?: string) {
      clearTimeout(timer)
      window.removeEventListener('message', receive)
      signal.removeEventListener('abort', cancel)
      if (answer) resolve(answer)
      else reject(new Error(error || 'No answer from Apple Intelligence.'))
    }
    function cancel() { finish('Stopped') }
    function receive(event: MessageEvent) {
      if (typeof event.data !== 'string') return
      try {
        const reply = JSON.parse(event.data)
        if (reply?.id === id) finish(reply.error, reply.answer)
      } catch { /* unrelated window message */ }
    }
    window.addEventListener('message', receive)
    signal.addEventListener('abort', cancel)
    bridge?.postMessage(JSON.stringify({id,prompt}))
  })
}
