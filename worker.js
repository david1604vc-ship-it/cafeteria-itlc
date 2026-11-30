// Worker mínimo que sirve la SPA de Cafetería 2 ITLC (assets estáticos).
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request)
  },
}
