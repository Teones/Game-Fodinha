/** "1 jogo", "2 jogos". */
export const contar = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`
