Pod::Spec.new do |s|
  s.name = 'Pip'
  s.version = '1.0.0'
  s.summary = 'Offline classroom tutor'
  s.description = s.summary
  s.author = 'Usman Ghani'
  s.homepage = 'https://github.com/usmanghani'
  s.license = 'MIT'
  s.platforms = { :ios => '15.1' }
  s.source = { :path => '.' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '*.swift'
  s.swift_version = '5.9'
end
