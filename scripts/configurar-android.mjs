import fs from 'fs';
import path from 'path';

// 1. build.gradle: noCompress para glb, gltf, wasm
const gradlePath = path.join('android', 'app', 'build.gradle');
if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf8');
  const versionName = process.env.ANDROID_VERSION_NAME || '2.3.0';
  const versionCode = process.env.ANDROID_VERSION_CODE || '11';
  if (!gradle.includes('noCompress')) {
    gradle = gradle.replace(
      'android {',
      'android {\n    aaptOptions {\n        noCompress "glb", "gltf", "wasm"\n    }'
    );
  }
  gradle = gradle.replace(/versionName\s+"[^"]*"/, `versionName "${versionName}"`);
  gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
  fs.writeFileSync(gradlePath, gradle, 'utf8');
  console.log(`Versao Android configurada: ${versionName} (${versionCode}).`);
}

// 2. AndroidManifest.xml: largeHeap="true", hardwareAccelerated="true" e queries para TTS_SERVICE (Android 11+)
const manifestPath = path.join('android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  if (!manifest.includes('android:largeHeap')) {
    manifest = manifest.replace('<application', '<application android:largeHeap="true"');
  }
  if (!manifest.includes('android:hardwareAccelerated')) {
    manifest = manifest.replace('<application', '<application android:hardwareAccelerated="true"');
  }
  if (!manifest.includes('android.intent.action.TTS_SERVICE')) {
    const ttsQueries = `    <!-- Visibilidade do Serviço Nativo de Síntese de Voz (Android 11+ / API 30+) -->\n    <queries>\n        <intent>\n            <action android:name="android.intent.action.TTS_SERVICE" />\n        </intent>\n    </queries>\n`;
    manifest = manifest.replace('</application>', `</application>\n\n${ttsQueries}`);
  }
  fs.writeFileSync(manifestPath, manifest, 'utf8');
  console.log('android:largeHeap="true", hardwareAccelerated e TTS_SERVICE queries configurados no AndroidManifest.xml.');
}

// 3. strings.xml: nome configurável (Naltas 3D ou Naltas Demo)
const appName = process.env.ANDROID_APP_NAME || 'Naltas 3D';
const stringsPath = path.join('android', 'app', 'src', 'main', 'res', 'values', 'strings.xml');
if (fs.existsSync(stringsPath)) {
  let strings = fs.readFileSync(stringsPath, 'utf8');
  strings = strings.replace(/<string name="app_name">.*?<\/string>/, `<string name="app_name">${appName}</string>`);
  strings = strings.replace(/<string name="title_activity_main">.*?<\/string>/, `<string name="title_activity_main">${appName}</string>`);
  fs.writeFileSync(stringsPath, strings, 'utf8');
  console.log(`Nome do app atualizado para ${appName} em strings.xml.`);
}

console.log('Configuracao do projeto Android concluida com sucesso.');
