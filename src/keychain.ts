import { $ } from "bun";
import { KEYCHAIN_SERVICE, KEYCHAIN_ACCOUNT } from "./config";

/**
 * Store API key in macOS Keychain
 */
export async function storeApiKey(apiKey: string): Promise<void> {
  try {
    // First, try to delete existing key if present
    await $`security delete-generic-password -a ${KEYCHAIN_ACCOUNT} -s ${KEYCHAIN_SERVICE}`.quiet();
  } catch {
    // Ignore error if key doesn't exist
  }

  try {
    await $`security add-generic-password -a ${KEYCHAIN_ACCOUNT} -s ${KEYCHAIN_SERVICE} -w ${apiKey}`.quiet();
  } catch (error) {
    throw new Error(
      "Failed to store API key in keychain. Make sure you have keychain access.",
    );
  }
}

/**
 * Retrieve API key from macOS Keychain
 */
export async function getApiKey(): Promise<string> {
  try {
    const result =
      await $`security find-generic-password -a ${KEYCHAIN_ACCOUNT} -s ${KEYCHAIN_SERVICE} -w`.text();
    return result.trim();
  } catch (error) {
    throw new Error(
      'API key not found in keychain. Please run "ai-cli init" to set up your API key.',
    );
  }
}

/**
 * Check if API key exists in keychain
 */
export async function hasApiKey(): Promise<boolean> {
  try {
    await $`security find-generic-password -a ${KEYCHAIN_ACCOUNT} -s ${KEYCHAIN_SERVICE}`.quiet();
    return true;
  } catch {
    return false;
  }
}

/**
 * Delete API key from keychain
 */
export async function deleteApiKey(): Promise<void> {
  try {
    await $`security delete-generic-password -a ${KEYCHAIN_ACCOUNT} -s ${KEYCHAIN_SERVICE}`.quiet();
  } catch (error) {
    throw new Error("Failed to delete API key from keychain.");
  }
}
