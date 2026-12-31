# Recording the voices

The voices are made once on a computer and saved in `public/voice`. The game only plays the files.
They come from [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), a free voice model (Apache 2.0).
`cast.mjs` decides which voice each character has and how much younger it is made.

After changing dialogue:

1. Run `npm install` in this folder.
2. Put `config.json`, `tokenizer.json`, `tokenizer_config.json` and `onnx/model_fp16.onnx` from
   [Kokoro-82M-v1.0-ONNX](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) in a folder named `m` here.
3. Run `node lines.mjs`, then `node make.mjs`, then `node pack.mjs`.

Only new lines are recorded. To change a character's voice, delete the `out` folder first.
