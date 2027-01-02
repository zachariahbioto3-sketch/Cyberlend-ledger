import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const tf = require('@tensorflow/tfjs');
require('@tensorflow/tfjs-backend-wasm');
const faceapi = require('@vladmandic/face-api/dist/face-api.node-wasm.js');
import sharp from 'sharp';

let ready = false;
export async function loadModels(modelsDir) {
  if (ready) return;
  await tf.setBackend('wasm');
  await tf.ready();
  await faceapi.nets.tinyFaceDetector.loadFromDisk(modelsDir);
  await faceapi.nets.faceLandmark68Net.loadFromDisk(modelsDir);
  await faceapi.nets.faceRecognitionNet.loadFromDisk(modelsDir);
  ready = true;
}

async function base64ToTensor(b64) {
  const buf = Buffer.from(b64.replace(/^data:image\/\w+;base64,/, ''), 'base64');
  const { data, info } = await sharp(buf)
    .removeAlpha()
    .toColorspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  return tf.tensor3d(new Uint8Array(data), [info.height, info.width, info.channels], 'int32');
}

async function bestDescriptor(tensor) {
  const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.2 });
  const result = await faceapi
    .detectSingleFace(tensor, options)
    .withFaceLandmarks()
    .withFaceDescriptor();
  return result || null;
}

export async function matchFaces({ idImageB64, livenessFramesB64 }, modelsDir) {
  await loadModels(modelsDir);

  const idTensor = await base64ToTensor(idImageB64);
  const idResult = await bestDescriptor(idTensor);
  idTensor.dispose();
  if (!idResult) return { verified: false, message: 'No face detected on ID image' };

  let best = null;
  for (const frameB64 of livenessFramesB64) {
    const t = await base64ToTensor(frameB64);
    const r = await bestDescriptor(t);
    t.dispose();
    if (r && (!best || r.detection.score > best.detection.score)) best = r;
  }
  if (!best) return { verified: false, message: 'No face detected in liveness frames' };

  const distance = faceapi.euclideanDistance(idResult.descriptor, best.descriptor);
  const THRESHOLD = 0.6;
  return {
    verified: distance < THRESHOLD,
    distance: Number(distance.toFixed(4)),
    message: distance < THRESHOLD ? 'Face match' : 'Face mismatch',
  };
}
