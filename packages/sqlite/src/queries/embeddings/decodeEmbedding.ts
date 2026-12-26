export const decodeEmbedding = (value: unknown): Float32Array | null => {
  if (!value) return null;
  if (value instanceof Float32Array) {
    return value.length > 0 ? value : null;
  }
  if (value instanceof Uint8Array) {
    if (value.byteLength < 4) return null;
    const vector = new Float32Array(
      value.buffer,
      value.byteOffset,
      Math.floor(value.byteLength / 4)
    );
    return vector.length > 0 ? vector : null;
  }
  if (value instanceof ArrayBuffer) {
    if (value.byteLength < 4) return null;
    const vector = new Float32Array(value);
    return vector.length > 0 ? vector : null;
  }
  return null;
};
