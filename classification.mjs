import {compare} from './engine.mjs?v=20261014-4';

export const AC_GROUPS=[
 {id:'equivalent',title:'Equivalent to AC',description:'Equivalent formulations, collected here and optionally included in custom graphs.'},
 {id:'weaker',title:'Known not equivalent to AC',description:'Principles that can hold without AC. Preprint-dependent results retain their source labels.'},
 {id:'unresolved',title:'Unresolved / to verify',description:'Cases that depend on a parameter, documented open questions, and comparisons that still need a citation. Open an entry for the cases already known.'}
];

export function classifyPrinciple(data,node,theory='ZF',includeResearch=true){
 const meta=node.ac_classification;
 if(node.id==='ac')return {group:'equivalent',label:'AC itself',note:'The reference axiom.'};
 if(meta&&(meta.valid_bases||[meta.base||'ZF']).includes(theory)&&(includeResearch||meta.layer!=='recent')){
  const group={equivalent:'equivalent',weaker:'weaker',open:'unresolved',parameter_dependent:'unresolved'}[meta.kind];
  if(group)return {...meta,group,label:meta.kind==='open'?'Documented open question':meta.kind==='parameter_dependent'?'Depends on parameters':meta.label||(meta.kind==='equivalent'?'Equivalent to AC':'Does not imply AC')};
 }
 const result=compare(data,node.id,'ac',theory,includeResearch);
 if(result.proof!==null)return {group:'equivalent',label:'Equivalent to AC',proof:result.proof,note:'See the recorded equivalence or implication path to AC.'};
 if(theory==='ZF'&&(/AC_equivalent|equivalent to AC/.test(node.status)))return {group:'equivalent',label:'Equivalent to AC',note:node.notes||'See the definition references for this formulation.',references:node.definition_evidence};
 if(theory==='ZF'&&/ZF_theorem|theorem of ZF/.test(node.status))return {group:'weaker',label:'Theorem of ZF',note:'Provable without any choice axiom; consequently does not imply AC, assuming Con(ZF).',references:node.definition_evidence};
 if(result.witnesses.length){
  const standard=includeResearch?compare(data,node.id,'ac',theory,false):result;
  const recent=standard.witnesses.length===0;
  return {group:'weaker',label:recent?'Does not imply AC · research':'Does not imply AC',layer:recent?'recent':'standard',witnesses:recent?result.witnesses:standard.witnesses,note:recent?'Supported by the cited recent construction or preprint. The source review status is retained.':'A recorded countermodel satisfies this principle while AC fails.'};
 }
 const parameterized=/parameterized/.test(node.node_kind||'')||Object.keys(node.parameters||{}).length>0;
 return {group:'unresolved',label:parameterized?'Depends on parameters / to verify':'Not yet classified',note:parameterized?'Fix the displayed parameters before comparing this family with AC. No uniform classification is asserted.':'The atlas has not yet recorded enough evidence to classify this statement. This is not a claim that the mathematical question is open.'};
}

export function graphEligible(data,node,theory='ZF',options={}){
 if(node.id==='ac'&&options.includeAC)return true;
 return (options.includeHidden||node.graph_visibility!=='hidden')&&(options.includeEquivalents||classifyPrinciple(data,node,theory,true).group!=='equivalent');
}

export function graphSlice(data,ids,relations,theory='ZF',kind='all',options={}){
 const eligible=ids.filter(id=>{const node=data.principles.find(n=>n.id===id);return node&&graphEligible(data,node,theory,options)});
 const logical=new Map();
 for(const r of relations.filter(r=>r.antecedents.length>0&&eligible.includes(r.consequent)&&r.antecedents.every(id=>eligible.includes(id)))){
  if(kind==='nonimplication'&&r.kind!=='nonimplication')continue;
  if(kind==='implication'&&r.kind==='nonimplication')continue;
  const key=JSON.stringify([r.kind,[...r.antecedents].sort(),r.consequent]);
  const old=logical.get(key);if(!old||(old.layer==='recent'&&r.layer!=='recent'))logical.set(key,r);
 }
 return {ids:eligible,edges:[...logical.values()]};
}
