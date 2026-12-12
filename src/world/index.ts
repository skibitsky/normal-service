import { cover } from './cover';
import { dream } from './dream';
import { quay } from './quay';
import { ride } from './ride';
import { square } from './square';
import { SceneId } from './stage';
import { studio } from './studio';
export function makeStage(id: SceneId, night = false, dawn = false) {
  const stage =
    id === 'cover'
      ? cover()
      : id === 'square' || id === 'return'
        ? square(id === 'return', dawn)
        : id === 'quay'
          ? quay(dawn)
          : id === 'ride'
            ? ride(night)
            : id === 'dream'
              ? dream()
              : studio(id === 'morning');
  stage.bake();
  return stage;
}
