import React, {useRef, useState} from 'react'
import {registerRootComponent, requireOptionalNativeModule} from 'expo'
import {Button, SafeAreaView, Text, View} from 'react-native'
import {useNetInfo} from '@react-native-community/netinfo'
import {WebView} from 'react-native-webview'

const pip = requireOptionalNativeModule('Pip')
const origin = process.env.EXPO_PUBLIC_CLASSROOM
const source = {uri: origin + '/'}
const trusted = url => url.startsWith(origin + '/')

function Classroom() {
  const web = useRef(null)
  const [local, setLocal] = useState(false)
  const [status, setStatus] = useState('Preparing offline files…')
  const [failed, setFailed] = useState(false)
  const {isConnected, isInternetReachable} = useNetInfo()
  const offline = isConnected === false || isInternetReachable === false
  const mode = local || offline
  function update() {
    web.current?.injectJavaScript('window.pipLocal=' + mode + ';true;')
  }
  React.useEffect(update, [mode])

  async function receive({nativeEvent: {url, data}}) {
    if (!trusted(url)) return
    let request
    try { request = JSON.parse(data) } catch { return }
    if (request?.type === 'cache') {
      setStatus(request.ready ? 'Offline files ready' : 'Download failed • retry online')
      return
    }
    if (typeof request?.prompt !== 'string' || typeof request.id !== 'string') return
    const reply = {id: request.id}
    try {
      if (!pip) throw Error('Install the iOS development build to use Apple Intelligence.')
      reply.answer = await pip.answer(request.prompt.slice(0, 4800))
    } catch (error) { reply.error = error.message }
    web.current?.postMessage(JSON.stringify(reply))
  }

  return <SafeAreaView style={{flex:1, backgroundColor:'#eef7f4'}}>
    <View style={{flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingHorizontal:16}}>
      <Text>{offline ? 'Offline • ' : ''}{status}</Text>
      <Button title={mode ? 'Pip · On device' : 'Pip · Online'} disabled={offline} onPress={()=>setLocal(!local)}/>
    </View>
    {failed ? <Button title="Reconnect to download the classroom and retry" onPress={()=>setFailed(false)}/> :
      <WebView ref={web} source={source} limitsNavigationsToAppBoundDomains
        onShouldStartLoadWithRequest={r=>trusted(r.url) || r.url==='about:blank'}
        injectedJavaScriptBeforeContentLoaded={'window.pipLocal=' + mode + ';true;'}
        onLoad={update} onError={()=>setFailed(true)} onMessage={receive}/>}
  </SafeAreaView>
}
registerRootComponent(Classroom)
