import type { GeometryProblem } from '../types/geometry';
import { elementaryA } from './elementaryA';
import { elementaryB } from './elementaryB';
import { juniorProblems } from './junior';

export const DEMO_PROBLEMS: GeometryProblem[] = [...elementaryA, ...elementaryB, ...juniorProblems];
