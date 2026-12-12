const origin = process.env.EXPO_PUBLIC_CLASSROOM
if (!/^https:\/\/[a-z0-9.-]+$/.test(origin || '')) throw Error('Set EXPO_PUBLIC_CLASSROOM to the HTTPS origin without a trailing slash')
module.exports = {
  name: 'Logo Teacher', slug: 'logo-teacher-ipad', version: '1.0.0',
  icon: './icon.png',
  ...(process.env.EAS_PROJECT_ID ? {extra:{eas:{projectId:process.env.EAS_PROJECT_ID}}} : {}),
  platforms: ['ios'], orientation: 'default',
  ios: {
    supportsTablet: true, bundleIdentifier: 'com.usmanghani.logoteacher',
    infoPlist: {
      WKAppBoundDomains: [new URL(origin).hostname],
      NSCameraUsageDescription: 'Share a drawing with Pip when you choose to take a photo.'
    }
  }
}
