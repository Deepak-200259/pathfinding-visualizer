import Experience from '../Experience.js'
import Building from './Building.js'
import Environment from './Environment.js'
import Floor from './Floor.js'
import Bike from './Bike.js'
import Grid from './Grid.js'
import * as PF from 'pathfinding'
import gsap from 'gsap'
import * as THREE from 'three'
import CurvedPath from './CurvedPath.js'

export default class World {
  constructor () {
    this.experience = new Experience()
    this.scene = this.experience.scene
    this.resources = this.experience.resources
    this.buildings = []
    this.gridMatrix = null
    this.isStarted = false
    // Wait for resources
    this.resources.on('ready', () => {
      // Setup
      //   this.floor = new Floor()

      this.environment = new Environment()

      // 7802966336
      this.gridCreator = new Grid()
      this.gridMatrix = this.gridCreator.gridMatrix

      this.pathFinder = new PF.AStarFinder()
      // grab grid setup values from Grid
      this.cellSize = this.gridCreator.cellSize
      this.cols = 16
      this.rows = 20

      this.matrix = []
      for (let row = 0; row < this.rows; row++) {
        this.matrix[row] = []
        for (let col = 0; col < this.cols; col++) {
          this.matrix[row][col] = 0
        }
      }
      document
        .querySelector('.start')
        .addEventListener('click', this.startMoving.bind(this))
      document
        .querySelector('.reset')
        .addEventListener('click', this.reset.bind(this))
    })
  }

  startMoving () {
    this.pfGrid = new PF.Grid(
      this.cols, // width = number of columns
      this.rows, // height = number of rows
      this.matrix
    )
    this.isStarted = true;
    const startX = 0
    const startY = 0
    const endX = this.cols - 1
    const endY = this.rows - 1

    const foundPath = this.pathFinder.findPath(
      startX,
      startY,
      endX, // cols - 1
      endY, // rows - 1
      this.pfGrid.clone()
    )
    // Animate along path
    if (foundPath.length !== 0) {
      this.curvedPath = new CurvedPath(foundPath, 0xfff000)
      this.bike = new Bike(this.curvedPath.curve)
    } else {
      alert('NO REACHABLE PATH EXISTS')
      this.isStarted = false;
    }
  }

  spawnBuilding (x, z, userData) {
    this.buildings.push(new Building(x, z, userData))
  }

  updateMatrixForBuilding (row, col) {
    // Mark cell as blocked (1 = blocked)
    // this.pfGrid.setWalkableAt(col, row, false) // x = col, y = row

    // Also update your matrix if needed
    this.matrix[row][col] = 1

    console.log(this.matrix)
  }

  reset () {
    this.isStarted = false;
    // Loop through and dispose each building's meshes
    this.buildings.forEach(building => {
      if (building.model) {
        building.model.traverse(child => {
          if (child.isMesh) {
            // Dispose geometry
            if (child.geometry) {
              child.geometry.dispose()
            }
            // Dispose material(s)
            if (child.material) {
              if (Array.isArray(child.material)) {
                child.material.forEach(mat => mat.dispose())
              } else {
                child.material.dispose()
              }
            }
          }
        })
        // Remove from scene
        this.scene.remove(building.model)
      }
    })
    if (this.bike && this.bike.model) {
      this.bike.model.traverse(child => {
        if (child.isMesh) {
          // Dispose geometry
          if (child.geometry) {
            child.geometry.dispose()
          }
          // Dispose material(s)
          if (child.material) {
            if (Array.isArray(child.material)) {
              child.material.forEach(mat => mat.dispose())
            } else {
              child.material.dispose()
            }
          }
        }
      })
      this.scene.remove(this.bike.model)
      this.bike = null
    }
    if (this.curvedPath) {
      this.curvedPath.dispose()
      this.curvedPath = null
    }

    // Clear array
    this.buildings.length = 0
    for (let row = 0; row < this.rows; row++) {
      this.matrix[row] = []
      for (let col = 0; col < this.cols; col++) {
        this.matrix[row][col] = 0
      }
    }
    console.log('All buildings reset and disposed.')
  }

  update () {
    if (this.bike) this.bike.update()
  }
}
