'use strict';

/**
 * 훅 설정을 읽는다.
 *
 * - HARNESS_HOOK_PROFILE=minimal|standard|strict (기본 minimal). 훅 수는 같고, strict 만 확인 대신 막는다.
 * - HARNESS_DISABLED_HOOKS=id,id 로 하나씩 끈다.
 */

const VALID_PROFILES = new Set(['minimal', 'standard', 'strict']);

function getHookProfile() {
  const profile = (process.env.HARNESS_HOOK_PROFILE ?? '').trim().toLowerCase();
  return VALID_PROFILES.has(profile) ? profile : 'minimal';
}

function isHookEnabled(id) {
  const disabled = (process.env.HARNESS_DISABLED_HOOKS ?? '').split(',').map(name => name.trim().toLowerCase());
  return !disabled.includes(id);
}

module.exports = { getHookProfile, isHookEnabled };
