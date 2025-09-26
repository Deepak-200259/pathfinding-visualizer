import Experience from '../Experience'
import * as THREE from 'three'

export default class Grid {
  constructor () {
    this.experience = new Experience()
    this.scene = this.experience.scene

    this.rows = 20
    this.cols = 16
    this.cellSize = 10

    this.tiles = []
    this.gridMatrix = this.gridCreator() // create the grid
  }

  gridCreator () {
    const { rows, cols, cellSize } = this

    const gridWidth = cols * cellSize
    const gridHeight = rows * cellSize

    // --- Draw grid lines ---
    const material = new THREE.LineBasicMaterial({ color: 0x888888 })
    const gridGeometry = new THREE.BufferGeometry()
    const vertices = []

    // vertical lines
    for (let i = 0; i <= cols; i++) {
      const x = i * cellSize - gridWidth / 2
      vertices.push(x, 0, -gridHeight / 2, x, 0, gridHeight / 2)
    }

    // horizontal lines
    for (let j = 0; j <= rows; j++) {
      const z = j * cellSize - gridHeight / 2
      vertices.push(-gridWidth / 2, 0, z, gridWidth / 2, 0, z)
    }

    gridGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(vertices, 3)
    )

    const grid = new THREE.LineSegments(gridGeometry, material)
    this.scene.add(grid)

    // --- Create tiles matrix ---
    const planeGeometry = new THREE.PlaneGeometry(
      cellSize * 0.95,
      cellSize * 0.95
    )
    const matrix = []

    for (let i = 0; i < cols; i++) {
      matrix[i] = []
      for (let j = 0; j < rows; j++) {
        const x = i * cellSize - gridWidth / 2 + cellSize / 2
        const z = j * cellSize - gridHeight / 2 + cellSize / 2

        const planeMaterial = new THREE.MeshStandardMaterial({
          color: 0x00ff00,
          side: THREE.DoubleSide
        })
        const plane = new THREE.Mesh(planeGeometry, planeMaterial)

        plane.rotation.x = -Math.PI / 2
        plane.position.set(x, 0.01, z)

        plane.userData.index = { row: j, col: i }
        plane.userData.position = { x, z }

        // special tile colors
        if (i === 0 && j === 0) {
          plane.material.color = new THREE.Color('orange')
        } else if (i === cols - 1 && j === rows - 1) {
          plane.material.color = new THREE.Color('pink')
        } else {
          plane.material.visible = false
        }

        this.scene.add(plane)
        this.tiles.push(plane)
        this.experience.intersectObjects.push(plane)

        matrix[i][j] = plane
      }
    }

    return matrix
  }
}
