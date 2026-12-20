export class View {
  async loadTemplate(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Template não encontrado: ${path}`);
    return response.text();
  }
  replaceTemplate(template, data) {
    return template.replace(/{{(\w+)}}/g, (_, key) => String(data[key] ?? ''));
  }
}
