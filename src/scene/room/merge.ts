import { BufferAttribute, BufferGeometry, Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type T3 = [number, number, number]

/** One primitive placed in model space: position, Euler rotation (radians) and scale. */
export type Piece = { g: BufferGeometry; p?: T3; r?: T3; s?: T3 }

const m = new Matrix4()
const q = new Quaternion()
const e = new Euler()
const v = new Vector3()
const sc = new Vector3()

/**
 * Bakes every piece that shares one material into a single geometry, so a detailed prop
 * (a camera with dials, buttons and rings) costs one draw call per material, not one per part.
 */
export function bake(pieces: Piece[]): BufferGeometry {
  const parts = pieces.map(({ g, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] }) => {
    const geo = g.index ? g.toNonIndexed() : g.clone()
    g.dispose()
    for (const name of Object.keys(geo.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name)
    }
    if (!geo.getAttribute('normal')) geo.computeVertexNormals()
    if (!geo.getAttribute('uv')) {
      geo.setAttribute('uv', new BufferAttribute(new Float32Array(geo.getAttribute('position').count * 2), 2))
    }
    geo.clearGroups()
    geo.applyMatrix4(m.compose(v.set(...p), q.setFromEuler(e.set(...r)), sc.set(...s)))
    return geo
  })
  const out = mergeGeometries(parts, false)
  parts.forEach((x) => x.dispose())
  if (!out) throw new Error('bake: pieces have mismatched attributes')
  return out
}
