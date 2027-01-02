import { ShaderChunk, MeshStandardMaterial } from 'three';
/* Contas de luz mais curtas. Superficie fosca (parede, piso, lona, mato) nao faz conta de brilho,
   face de costas para a luz nao consulta sombra. Pintura, cromado e vidro seguem completos. */
// 0 bonito, 1 leve, 2 maximo. Computador comeca no maximo; celular e tablet, no bonito.
let NIVEL = 0;
try {
  const g = localStorage.getItem('mrlife-leve');
  NIVEL = g == null ? (matchMedia('(pointer: fine)').matches && !navigator.maxTouchPoints ? 2 : 0) : +g || 0;
} catch {}
const LEVE = NIVEL == 1 ? 1 : 0,
  MAX = NIVEL == 2;
function troca(k, a, b) {
  ShaderChunk[k].includes(a) ? (ShaderChunk[k] = ShaderChunk[k].replaceAll(a, b)) : console.error('leve: ' + k);
}
troca(
  'lights_physical_pars_fragment',
  'vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );',
  `#if ! defined( USE_RETROREFLECTION ) && ! defined( USE_DIFFUSE_ROUGHNESS )
	if ( dotNL <= 0.0 ) return;
	#ifndef FOSCO
	if ( material.roughness > ${LEVE ? '0.5' : '0.7'} && material.metalness < 0.3 )
	#endif
	{
		reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * 0.955;
		reflectedLight.directSpecular += irradiance * 0.011;
		return;
	}
	#endif
	#ifndef FOSCO
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );`,
);
troca('lights_physical_pars_fragment', 'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );', 'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );\n#endif\n');
// sombra macia com 4 leituras fixas, sem seno e cosseno por ponto
{
  const k = 'shadowmap_pars_fragment',
    a = ShaderChunk[k],
    b = a.replace(
      /shadow = \(\s*texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample\( 0[\s\S]*?\) \* 0\.2;/,
      `vec2 so = vec2( .62, .26 ) * radius;
				shadow = ( texture( shadowMap, vec3( shadowCoord.xy + so, shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy - so, shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy + vec2( -so.y, so.x ), shadowCoord.z ) ) + texture( shadowMap, vec3( shadowCoord.xy + vec2( so.y, -so.x ), shadowCoord.z ) ) ) * 0.25;`,
    );
  a == b && console.error('leve: sombra');
  ShaderChunk[k] = b;
}
// sombra desligada (estrada): nem le o mapa
troca('shadowmap_pars_fragment', 'bool frustumTest = inFrustum', 'bool frustumTest = shadowIntensity > 0.0 && inFrustum');
troca('lights_fragment_begin', '( directLight.visible && receiveShadow ) ? getShadow', '( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 ) ? getShadow');
troca('lights_fragment_maps', 'irradiance += getIBLIrradiance( geometryNormal );', 'vec3 irrAmb = getIBLIrradiance( geometryNormal ); irradiance += irrAmb;');
troca(
  'lights_fragment_maps',
  'vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );',
  `#if defined( FOSCO ) && defined( ENVMAP_TYPE_PMREM )
		vec3 iblRadiance = irrAmb * RECIPROCAL_PI;
		#elif defined( ENVMAP_TYPE_PMREM ) && defined( RE_IndirectDiffuse ) && defined( STANDARD )
		vec3 iblRadiance = material.roughness > ${LEVE ? '0.6' : '0.75'} ? irrAmb * RECIPROCAL_PI : getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
		#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif`,
);
// material fosco de nascenca ja compila sem a conta de brilho
const fosco = m => !m.isMeshPhysicalMaterial && !m.roughnessMap && !m.retroreflectivity && !m.normalMap && m.roughness > (LEVE ? 0.5 : 0.7) && m.metalness < 0.3;
MeshStandardMaterial.prototype.onBeforeCompile = function (s) {
  fosco(this) && (s.fragmentShader = '#define FOSCO\n' + s.fragmentShader);
};
MeshStandardMaterial.prototype.customProgramCacheKey = function () {
  return this.onBeforeCompile.toString() + (fosco(this) ? 'F' : '');
};
/* Ajustes: escolha do grafico e contador de quadros, para saber se o aparelho esta dando conta. */
function caixaLeve(sh, guarda) {
  sh.insertAdjacentHTML(
    'beforeend',
    `<h3>Gr\u00e1ficos</h3><div class="g2" style="grid-template-columns:repeat(3,1fr)"><button id="gM" class="${MAX ? 'on' : 'l'}">Máximo</button><button id="gB" class="${NIVEL ? 'l' : 'on'}">Bonito</button><button id="gL" class="${LEVE ? 'on' : 'l'}">Leve</button></div><p style="margin-top:8px">O Máximo liga a sombra de verdade na estrada, mais árvores e imagem mais nítida. Se travar, use Leve: tira a sombra do sol e desenha menos detalhe. Agora: <b id="gF">medindo</b>.</p>`,
  );
  const muda = v => {
    if (v == NIVEL) return;
    try {
      (localStorage.setItem('mrlife-leve', v), localStorage.removeItem('mrlife-nit'));
    } catch {}
    (guarda(), location.reload());
  };
  ((document.getElementById('gM').onclick = () => muda(2)), (document.getElementById('gB').onclick = () => muda(0)), (document.getElementById('gL').onclick = () => muda(1)));
  let n = 0,
    t = performance.now();
  const f = a => {
    const e = document.getElementById('gF');
    if (!e) return;
    (n++, a - t > 1000 && ((e.textContent = Math.round((n * 1000) / (a - t)) + ' quadros por segundo'), (n = 0), (t = a)));
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
export { LEVE, MAX, caixaLeve };
