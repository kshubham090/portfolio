export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export function photo(data: FormData, key: string) {
  const f = data.get(key);
  return f instanceof File && f.size ? f : undefined;
}
