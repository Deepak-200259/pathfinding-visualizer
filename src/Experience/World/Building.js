import * as THREE from 'three'
import Experience from '../Experience.js'

export default class Building {
  constructor (x, z, userData) {
    this.experience = new Experience()
    this.scene = this.experience.scene
    this.resources = this.experience.resources
    this.time = this.experience.time
    this.debug = this.experience.debug
    this.position = new THREE.Vector3(x, 0, z)

    // Debug
    if (this.debug.active) {
      this.debugFolder = this.debug.ui.addFolder('Building')
    }

    // Available building keys, scales, and position offsets
    this.buildingConfigs = {
      // building1: { scale: 100, offset: new THREE.Vector3(0, 0, 0) },
      building2: { scale: 0.008, offset: new THREE.Vector3(-2, -1, 2.5) },
      building3: { scale: 0.065, offset: new THREE.Vector3(0, 0, 0) }, // FINE
      building4: { scale: 0.017, offset: new THREE.Vector3(0, 0, 0) }
    }

    // Pick a random one
    const keys = Object.keys(this.buildingConfigs)
    this.randomKey = keys[Math.floor(Math.random() * keys.length)]
    console.log('Spawned:', this.randomKey)
    this.userData = userData.index
    this.experience.world.updateMatrixForBuilding(
      this.userData.row,
      this.userData.col
    )
    console.log(this.userData)

    this.resource = this.resources.items[this.randomKey]

    this.setModel()
  }

  setModel () {
    this.model = this.resource.scene.clone(true)

    // Apply config
    const config = this.buildingConfigs[this.randomKey]
    this.model.scale.setScalar(config.scale)
    // Random rotation in multiples of 90 degrees
    const rotations = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]

    this.model.rotation.y =
      this.randomKey !== 'building2'
        ? rotations[Math.floor(Math.random() * rotations.length)]
        : 0
    // Position: grid position + per-building offset
    this.model.position.copy(this.position).add(config.offset)
    this.model.userData = this.userData
    this.scene.add(this.model)

    // Shadows
    this.model.traverse(child => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true
        child.receiveShadow = true
      }
      child.userData = this.userData
    })
  }

  update () {}
}
