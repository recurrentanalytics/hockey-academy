import type { ModelDef } from '../kit.tsx';
import { flight } from './Flight.tsx';
import { slideModel } from './Slide.tsx';
import { reaction } from './Reaction.tsx';
import { turn } from './Turn.tsx';
import { stick } from './Stick.tsx';
import { impulse } from './Impulse.tsx';
import { skate } from './Skate.tsx';
import { balance } from './Balance.tsx';

export const MODELS: ModelDef[] = [flight, slideModel, reaction, turn, stick, impulse, skate, balance];
export const modelById = (id: string | undefined) => MODELS.find((m) => m.id === id) ?? MODELS[0];
