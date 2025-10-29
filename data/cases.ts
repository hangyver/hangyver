import { Case } from '../types';

import { PHOTO_ENHANCEMENT_CASES } from './photoEnhancementCases';
import { CREATIVE_TRANSFORMATION_CASES } from './creativeTransformationCases';
import { CHARACTER_OBJECT_CREATION_CASES } from './characterObjectCreationCases';
import { STYLE_ART_GENERATION_CASES } from './styleArtGenerationCases';
import { SCENE_ENVIRONMENT_CASES } from './sceneEnvironmentCases';
import { PRODUCT_AD_MOCKUPS_CASES } from './productAdMockupsCases';
import { EDITING_MANIPULATION_CASES } from './editingManipulationCases';
import { FUN_EXPERIMENTAL_CASES } from './funExperimentalCases';

export const CASES_DATA: Case[] = [
  ...PHOTO_ENHANCEMENT_CASES,
  ...CREATIVE_TRANSFORMATION_CASES,
  ...CHARACTER_OBJECT_CREATION_CASES,
  ...STYLE_ART_GENERATION_CASES,
  ...SCENE_ENVIRONMENT_CASES,
  ...PRODUCT_AD_MOCKUPS_CASES,
  ...EDITING_MANIPULATION_CASES,
  ...FUN_EXPERIMENTAL_CASES,
];
