import * as THREE from 'three'
import Experience from '../Experience.js'

export default class CurvedPath {
  constructor (pointsArray = [], color = 0xff0000) {
    this.experience = new Experience()
    this.scene = this.experience.scene
    // Convert path to world positions
    const gridWidth =
      this.experience.world.cellSize * this.experience.world.cols
    const gridHeight =
      this.experience.world.cellSize * this.experience.world.rows

    this.pointsArray = pointsArray.map(([col, row]) => {
      const x =
        col * this.experience.world.cellSize -
        gridWidth / 2 +
        this.experience.world.cellSize / 2
      const z =
        row * this.experience.world.cellSize -
        gridHeight / 2 +
        this.experience.world.cellSize / 2
      return new THREE.Vector3(x, 0.5, z)
    })

    // this.pointsArray = pointsArray.map(
    //   p => new THREE.Vector3(p.x, p.y, p.z) // ensure Vector3 format
    // )

    this.color = color
    this.curve = null
    this.line = null

    this.setCurve()
    this.setLine()
  }

  setCurve () {
    if (this.pointsArray.length < 2) {
      console.warn('CurvedPath requires at least 2 points.')
      return
    }

    this.curve = new THREE.CatmullRomCurve3(
      this.pointsArray,
      false,
      'centripetal',
      10
    )
  }

  setLine () {
    if (!this.curve) return

    const curvePoints = this.curve.getPoints(100) // sampling resolution
    const geometry = new THREE.BufferGeometry().setFromPoints(curvePoints)

    const material = new THREE.LineBasicMaterial({
      color: this.color,
      linewidth: 2 // note: ignored in most browsers (WebGL spec)
    })

    this.line = new THREE.Line(geometry, material)
    this.scene.add(this.line)
  }

  updatePoints (newPointsArray) {
    this.pointsArray = newPointsArray.map(p => new THREE.Vector3(p.x, p.y, p.z))

    if (this.line) {
      this.scene.remove(this.line)
      this.line.geometry.dispose()
      this.line.material.dispose()
      this.line = null
    }

    this.setCurve()
    this.setLine()
  }

  dispose () {
    if (this.line) {
      // Remove from scene
      this.scene.remove(this.line)

      // Dispose geometry
      if (this.line.geometry) {
        this.line.geometry.dispose()
      }

      // Dispose material
      if (this.line.material) {
        this.line.material.dispose()
      }

      this.line = null
    }

    // Remove references to help GC
    this.curve = null
    this.pointsArray = []
  }
}
