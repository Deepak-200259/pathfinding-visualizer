import * as THREE from 'three'
import Experience from '../Experience.js'

export default class RaycastManager {
  constructor () {
    this.experience = new Experience()
    this.sizes = this.experience.sizes
    this.scene = this.experience.scene
    this.canvas = this.experience.canvas
    this.camera = this.experience.camera.instance
    this.renderer = this.experience.renderer.instance
    this.time = this.experience.time
    this.debug = this.experience.debug
    this.experience.intersectObjects = []

    this.intializeRaycaster()
    this.setupEventListners()
  }

  intializeRaycaster () {
    this.raycaster = new THREE.Raycaster()
    this.pointer = new THREE.Vector2()
  }

  setupEventListners () {
    // Left click → spawn
    window.addEventListener('click', e => {
      // if (e.button === 0) {
      // left button
      this.setPointer(e)
      this.handleRaycastSpawn(e)
      // }
    })

    // Right click → remove
    window.addEventListener('contextmenu', e => {
      e.preventDefault() // prevent browser menu
      this.setPointer(e)
      this.handleRaycastRemove(e)
    })
  }

  setPointer (e) {
    this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
  }

  handleRaycastSpawn (e) {
    if (!this.experience.world.isStarted) {
      this.raycaster.setFromCamera(this.pointer, this.camera)
      const intersects = this.raycaster.intersectObjects(
        this.experience.intersectObjects
      )

      if (intersects.length > 0) {
        const cellData = intersects[0].object.userData

        console.log(this.experience.world.matrix[cellData.index.row])

        // ✅ Prevent duplicate building if already occupied
        if (
          this.experience.world.matrix[cellData.index.row][
            cellData.index.col
          ] === 1
        ) {
          console.log(
            `Cell at row=${cellData.index.row}, col=${cellData.index.col} already occupied`
          )
          return
        }

        this.experience.world.spawnBuilding(
          cellData.position.x,
          cellData.position.z,
          cellData
        )
      }
    }
  }

  handleRaycastRemove (e) {
    if (!this.experience.world.isStarted) {
      this.raycaster.setFromCamera(this.pointer, this.camera)
      const intersects = this.raycaster.intersectObjects(
        this.experience.world.buildings.map(b => b.model) // check all buildings
      )
      if (intersects.length > 0) {
        const building = this.experience.world.buildings.find(
          b => b.model.userData === intersects[0].object.userData // adjust if hierarchy differs
        )

        if (building) {
          this.experience.world.matrix[building.userData.row][
            building.userData.col
          ] = 0
          building.dispose?.() // if you add a dispose() in Building
          this.scene.remove(building.model)

          // Clean up arrays
          const index = this.experience.world.buildings.indexOf(building)
          if (index > -1) this.experience.world.buildings.splice(index, 1)
        }
      }
    }
  }
}
