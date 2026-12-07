// Lukker snitfladerne, hvor en model er skåret op med snitplaner: uden dem ser man ind i delene, og de ser hule ud.
// Kører kun i browseren (viseren og nærbilledet), ikke i byggetjekket.
//
// Metoden er stencilbufferen: for hvert materiale og hvert snitplan tælles, om en pixel i snitplanet ligger inde i en
// af materialets dele (bagsider tæller op, forsider ned, uden dybdetest). Bagefter tegnes en flade i planet med
// materialets farve dér, hvor tælleren ikke er nul. Det virker for alle lukkede dele, også dem, der drejer.
// Delene skal være lukkede legemer. En åben flade (fx et rør uden ender) markeres med userData.åben = true og
// springes over. Gennemsigtige materialer (olie) får ingen snitflade.
import * as THREE from 'three';

/** Tilføjer snitflader til alle dele i model, der er skåret af materialets snitplaner. Returnerer fladerne, som skal i scenen. */
export function lukSnitflader(model: THREE.Object3D, størrelse = 40): THREE.Group {
  const grupper = new Map<THREE.Material, THREE.Mesh[]>();
  model.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || Array.isArray(mesh.material) || mesh.userData.åben) return;
    const mat = mesh.material;
    if (!mat.clippingPlanes?.length || mat.transparent) return;
    if (!grupper.has(mat)) grupper.set(mat, []);
    grupper.get(mat)!.push(mesh);
  });

  const flader = new THREE.Group();
  let orden = 10; // efter alle almindelige dele (renderOrder 0)
  for (const [mat, dele] of grupper) {
    const planer = mat.clippingPlanes!;
    planer.forEach((plan, i) => {
      // Fladen i plan i skal kun dække det stykke, der er skåret væk: ved et hjørnesnit (clipIntersection) dér, hvor
      // de andre planer også skærer; ellers dér, hvor de andre planer ikke skærer.
      const andre = planer.filter((_, j) => j !== i).map((p) => (mat.clipIntersection ? p.clone().negate() : p.clone()));
      const tæl = (side: THREE.Side, op: THREE.StencilOp) =>
        new THREE.MeshBasicMaterial({
          side, colorWrite: false, depthWrite: false, depthTest: false, clippingPlanes: [plan],
          stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op,
        });
      const bag = tæl(THREE.BackSide, THREE.IncrementWrapStencilOp);
      const for_ = tæl(THREE.FrontSide, THREE.DecrementWrapStencilOp);
      for (const del of dele) {
        for (const m of [bag, for_]) {
          const tæller = new THREE.Mesh(del.geometry, m);
          tæller.renderOrder = orden;
          tæller.raycast = () => {};
          del.add(tæller); // følger delen, også når den drejer eller skjules
        }
      }
      const farve = (mat as THREE.MeshStandardMaterial).color ?? new THREE.Color(0x888888);
      const flade = new THREE.Mesh(
        new THREE.PlaneGeometry(størrelse, størrelse),
        new THREE.MeshStandardMaterial({
          color: farve, roughness: 0.75, metalness: 0.05, side: THREE.DoubleSide, clippingPlanes: andre,
          stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc,
          stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp,
        }),
      );
      plan.coplanarPoint(flade.position);
      flade.lookAt(flade.position.clone().sub(plan.normal)); // vender mod den side, der er skåret væk
      flade.renderOrder = orden + 1;
      flade.frustumCulled = false; // den skal altid tegnes, for det er den, der rydder stencil-bufferen bagefter
      flade.onAfterRender = (renderer) => renderer.clearStencil();
      flader.add(flade);
      orden += 2;
    });
  }
  return flader;
}
