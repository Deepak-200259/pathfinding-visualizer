import * as THREE from 'three'
import Experience from '../Experience.js'

export default class Bike {
  constructor (curve) {
    this.experience = new Experience()
    this.scene = this.experience.scene
    this.resources = this.experience.resources
    this.time = this.experience.time
    this.debug = this.experience.debug

    // Save curve (CatmullRomCurve3 from CurvedPath class)
    this.curve = curve
    this.curveProgress = 0 // goes from 0 → 1
    this.speed = 0.00002 // adjust to taste
    this.reached = false

    // Debug
    if (this.debug.active) {
      this.debugFolder = this.debug.ui.addFolder('Bike')
    }

    // Resource
    this.resource = this.resources.items.BikeModel

    this.setModel()
    this.setAnimation()
  }

  setModel () {
    this.model = this.resource.scene
    this.model.scale.set(2, 2, 2)
    this.scene.add(this.model)

    this.model.traverse(child => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true
      }
    })
  }

  setAnimation () {
    this.animation = {}

    // Mixer
    this.animation.mixer = new THREE.AnimationMixer(this.model)

    // Actions
    this.animation.actions = {}

    this.animation.actions.ride = this.animation.mixer.clipAction(
      this.resource.animations[0]
    )
    this.animation.actions.current = this.animation.actions.ride
    this.animation.actions.current.play()

    // Play the action
    this.animation.play = name => {
      const newAction = this.animation.actions[name]
      const oldAction = this.animation.actions.current

      newAction.reset()
      newAction.play()
      newAction.crossFadeFrom(oldAction, 1)

      this.animation.actions.current = newAction
    }

    // Debug
    if (this.debug.active) {
      const debugObject = {
        riding: () => {
          this.animation.play('ride')
        }
      }
      this.debugFolder.add(debugObject, 'riding')
    }
  }

  update () {
    this.animation.mixer.update(this.time.delta * 0.001)

    if (this.curve) {
      console.log('moving')

      // advance along curve
      this.curveProgress += this.speed * this.time.delta
      if (this.curveProgress > 1) {
        if (!this.reached) {
          this.reached = true
          this.animation.play('ride')
        }
        return
      } // loop back

      // get position on curve
      const position = this.curve.getPointAt(this.curveProgress)
      this.model.position.copy(position)

      // get direction (tangent) and make Bike face it
      const tangent = this.curve.getTangentAt(this.curveProgress).normalize()
      const axis = new THREE.Vector3(0, 1, 0) // up axis
      const quaternion = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1), // default forward
        tangent
      )
      this.model.quaternion.slerp(quaternion, 0.1) // smooth rotation
    }
  }
}
