import * as T from 'three'

// A small model built from a truss, pressurised modules, thermal radiators
// and four pairs of photovoltaic arrays. All the panel cells share one draw.
export function station() {
  const group = new T.Group()
  const parts = []
  function box(x, y, z, w, h, d, color) {
    parts.push({ x, y, z, w, h, d, color })
  }
  box(0, 0, 0, 11, 0.18, 0.24, 0xd2e2fa)
  for (const side of [-1, 1]) {
    for (const arm of [2.6, 4.9]) {
      const x = arm * side
      for (const sign of [-1, 1]) {
        box(x, sign * 1.9, 0, 0.09, 3.95, 0.1, 0xe0e9fa)
        for (const offset of [-0.48, 0.48]) {
          box(x + offset, sign * 2.17, 0, 0.9, 3.46, 0.08, 0xe6a25a)
          for (let j = 0; j < 8; j++)
            box(
              x + offset,
              sign * (0.67 + 0.425 * j),
              0.066,
              0.825,
              0.39,
              0.062,
              j % 2 ? 0x263b69 : 0x162754,
            )
        }
      }
    }
    for (let k = 0; k < 3; k++) box(side * 1.38, -0.57 - 0.46 * k, 0.05, 1, 0.41, 0.15, 0xf1f5ff)
    box(side * 1.4, 0.4, 0, 0.66, 0.66, 0.62, 0xa8b3c2)
  }
  const blocks = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial({ roughness: 0.57, metalness: 0.19 }),
    parts.length,
  )
  const matrix = new T.Matrix4()
  parts.forEach(({ x, y, z, w, h, d, color }, index) => {
    blocks.setMatrixAt(index, matrix.makeScale(w, h, d).setPosition(x, y, z))
    blocks.setColorAt(index, new T.Color(color))
  })
  group.add(blocks)
  for (const [y, r, h] of [
    [-1.64, 0.31, 1.44],
    [-0.56, 0.42, 0.67],
    [0.38, 0.32, 1.1],
    [1.57, 0.4, 0.97],
    [2.44, 0.27, 0.67],
  ]) {
    const body = new T.Mesh(
      new T.CylinderGeometry(r, r, h, 10),
      new T.MeshStandardMaterial({ color: 0xdce3ed, metalness: 0.28 }),
    )
    body.position.set(0, y, 0.2)
    group.add(body)
  }
  group.rotation.set(0.34, -0.28, 0.44)
  return group
}
