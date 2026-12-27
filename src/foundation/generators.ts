// Data generators: unique values for every run
export function uniqueName(prefix = 'Auto') {
  return `${prefix}${Date.now().toString().slice(-6)}`;
}
