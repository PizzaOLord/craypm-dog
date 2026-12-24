// Three shots: the rule sign (hill behind), the man on the hill, Goggles.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'sign', keys: [K(0, ['pos:7,1.9,9,1.1'], 'FS', -90, 2, 38, {push: 1.15})]},
  {name: 'hill', keys: [K(3.3, ['pos:60,16,12.5,3.6'], 'FS', -90, -8, 30, {push: 1.3})]},
  {name: 'kid', keys: [K(6.6, ['pos:0,1.2,7.85,0.5'], 'FS', 72, 3, 34, {push: 1.2})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
