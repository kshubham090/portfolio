import { createWorker, OEM } from "tesseract.js";
import workerPath from "tesseract.js/dist/worker.min.js?url";
import corePath from "tesseract.js-core/tesseract-core-lstm.wasm.js?url";
import language from "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz?url";
export async function openReader() {
  const langPath = new URL(".", new URL(language, location.href)).href;
  return createWorker("eng", OEM.LSTM_ONLY, {
    workerPath,
    corePath,
    langPath,
    cacheMethod: "none",
    workerBlobURL: false,
  });
}
