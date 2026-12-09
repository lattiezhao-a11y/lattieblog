import Definition from './Definition.astro';
import Lemma from './Lemma.astro';
import Proof from './Proof.astro';
import Remark from './Remark.astro';
import Theorem from './Theorem.astro';

export { Definition, Lemma, Proof, Remark, Theorem };

/** Pass to `<Content components={academicComponents} />` so MDX can use them without imports. */
export const academicComponents = { Definition, Theorem, Lemma, Proof, Remark };
