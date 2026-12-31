export async function openDatabase(bytes) {
  const {
    instance: { exports: db },
  } = await WebAssembly.instantiate(bytes);
  return (line) => {
    const command = new TextEncoder().encode(line);
    if (command.length > 1024) return { error: true };
    const start = db.input_ptr();
    new Uint8Array(db.memory.buffer, start, command.length).set(command);
    const length = db.execute(command.length),
      ptr = db.output_ptr();
    return JSON.parse(
      new TextDecoder().decode(new Uint8Array(db.memory.buffer, ptr, length)),
    );
  };
}
