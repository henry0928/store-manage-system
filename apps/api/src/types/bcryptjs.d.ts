declare module 'bcryptjs' {
  export function compare(data: string, encrypted: string): Promise<boolean>
  export function compare(data: string, encrypted: string, callback: (err: Error | null, same: boolean) => void): void
  export function hash(data: string, saltOrRounds: number): Promise<string>
  export function hash(data: string, saltOrRounds: number, callback: (err: Error | null, encrypted: string) => void): void
  export function genSalt(rounds: number): Promise<string>
  export function genSalt(rounds: number, callback: (err: Error | null, salt: string) => void): void
  export function getSalt(hash: string): string
  export function compareSync(data: string, encrypted: string): boolean
  export function hashSync(data: string, salt: string): string
  export function genSaltSync(rounds: number): string
  export function getRounds(hash: string): number
  export const version: string
  export default {
    compare,
    hash,
    genSalt,
    getSalt,
    compareSync,
    hashSync,
    genSaltSync,
    getRounds,
    version,
  }
}
