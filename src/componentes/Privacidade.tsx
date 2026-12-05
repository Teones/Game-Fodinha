// O que o app guarda, em linguagem simples.
const CONTATO = import.meta.env.VITE_CONTATO_EMAIL

export function Privacidade() {
  return (
    <section className="cartao privacidade">
      <span className="rotulo">PRIVACIDADE</span>
      <p>
        <b>O que guardamos:</b> seu nome e e-mail do Google, os grupos de que você participa e os jogos registrados neles.
      </p>
      <p>
        <b>Dados dos amigos:</b> os jogadores são nomes e apelidos digitados pela mesa, com troféus e dívidas. Eles não precisam
        ter conta.
      </p>
      <p>
        <b>Quem vê:</b> só os membros de cada grupo. Nada é público e nada é vendido. O responsável pelo app consegue ver o banco
        pelo console do Firebase.
      </p>
      <p>
        <b>Sem conta:</b> os jogos avulsos ficam só neste celular.
      </p>
      <p>
        <b>Quer apagar?</b> Em Sua conta dá pra excluir a conta e os dados. O dono apaga jogadores, jogos ou o grupo inteiro.
      </p>
      <p>
        <b>Responsável:</b> Teones Alex{CONTATO && <> · <a href={`mailto:${CONTATO}`}>{CONTATO}</a></>}
      </p>
    </section>
  )
}
