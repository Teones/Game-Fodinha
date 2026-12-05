import { useState } from 'react'
import { gravando } from '../../dados/avisos.ts'
import { BotaoDoisToques } from '../../componentes/BotaoDoisToques.tsx'
import { CopiarLink } from '../../componentes/CopiarLink.tsx'
import { Icone } from '../../componentes/Icone.tsx'
import { db } from '../../dados/firebase.ts'
import { apagarPedido, aprovarPedido, conviteValendo, gerarConvite, mudarPapel, tirarMembro, type Conta, type Grupo, type Pedido } from '../../dados/grupos.ts'
import { ehOUnicoDono, NOME_DO_PAPEL, type Papel } from '../../jogo/grupo.ts'

const PAPEIS: Papel[] = ['dono', 'condutor', 'ver']

function Convidar({ grupo, conta }: { grupo: Grupo; conta: Conta }) {
  const valendo = conviteValendo(grupo.convite)
  const gerar = () => gravando(gerarConvite(db, grupo, conta), 'Não deu pra gerar o link.')
  return (
    <section className="cartao">
      <b>Link de convite</b>
      {valendo ? (
        <>
          <code className="link">
            {location.host}/c/{valendo.codigo}
          </code>
          <CopiarLink codigo={valendo.codigo} />
          <span className="fraco">
            Vale até {valendo.expira.toDate().toLocaleDateString('pt-BR')}. Quem abrir entra com Google e cai nos pedidos, pra você aprovar.
          </span>
          <BotaoDoisToques className="botao-texto" confirmacao="Toque de novo: o link atual para de funcionar" aoConfirmar={gerar}>
            Gerar link novo (o atual para de funcionar)
          </BotaoDoisToques>
        </>
      ) : (
        <>
          <span className="fraco">Não tem link valendo agora. Cada link vale por 7 dias.</span>
          <button className="botao" onClick={gerar}>
            Gerar link
          </button>
        </>
      )}
    </section>
  )
}

function PedidoDeEntrada({ grupo, pedido }: { grupo: Grupo; pedido: Pedido }) {
  const [papel, setPapel] = useState<Papel>('ver')
  return (
    <div className="cartao aviso">
      <span className="item-nome">
        <b>{pedido.nome}</b>
        <small>{pedido.email}</small>
      </span>
      <div className="pilulas">
        <span className="fraco">Entra como:</span>
        {(['condutor', 'ver'] as const).map((p) => (
          <button key={p} className={papel === p ? `pilula ${p} escolhida` : 'pilula'} aria-pressed={papel === p} onClick={() => setPapel(p)}>
            {NOME_DO_PAPEL[p]}
          </button>
        ))}
      </div>
      <div className="linha">
        <button className="botao principal compacto estica" onClick={() => gravando(aprovarPedido(db, grupo.id, pedido, papel))}>
          Aprovar
        </button>
        <button className="botao estica" onClick={() => gravando(apagarPedido(db, grupo.id, pedido.uid))}>
          Recusar
        </button>
      </div>
    </div>
  )
}

export function AbaMembros({ grupo, conta, pedidos }: { grupo: Grupo; conta: Conta; pedidos: Pedido[] }) {
  const [aberto, setAberto] = useState('')
  const ehDono = grupo.donos.includes(conta.uid)
  const membros = grupo.membrosIds
    .map((uid) => ({ uid, papel: grupo.membros[uid], ...grupo.perfis[uid] }))
    .sort((a, b) => PAPEIS.indexOf(a.papel) - PAPEIS.indexOf(b.papel) || a.nome.localeCompare(b.nome, 'pt-BR'))

  return (
    <>
      {ehDono ? (
        <Convidar grupo={grupo} conta={conta} />
      ) : (
        <p className="cartao tracejado">Quer chamar alguém? Peça o link de convite pra um dono do grupo.</p>
      )}
      {pedidos.length > 0 && <span className="rotulo">PEDIDOS PRA ENTRAR</span>}
      {pedidos.map((p) => (
        <PedidoDeEntrada key={p.uid} grupo={grupo} pedido={p} />
      ))}

      <span className="rotulo">MEMBROS · {membros.length}</span>
      {membros.map((m) => {
        const souEu = m.uid === conta.uid
        const editavel = ehDono && !ehOUnicoDono(grupo.donos, m.uid)
        return (
          <div className="item" key={m.uid}>
            <div className="item-topo">
              <span className="bolinha escura">{m.nome.charAt(0)}</span>
              <span className="item-nome">
                <b>
                  {m.nome}
                  {souEu && ' (você)'}
                </b>
                <small>{m.email}</small>
              </span>
              {editavel ? (
                <button className={`pilula ${m.papel}`} aria-expanded={aberto === m.uid} onClick={() => setAberto(aberto === m.uid ? '' : m.uid)}>
                  {NOME_DO_PAPEL[m.papel]}
                  <Icone nome="abrir" tamanho={12} traco={2.6} />
                </button>
              ) : (
                <span className={`pilula ${m.papel}`}>{NOME_DO_PAPEL[m.papel]}</span>
              )}
            </div>
            {editavel && aberto === m.uid && (
              <div className="ficha pilulas">
                {PAPEIS.map((p) => (
                  <button
                    key={p}
                    className={m.papel === p ? `pilula ${p}` : 'pilula'}
                    onClick={() => {
                      gravando(mudarPapel(db, grupo.id, m.uid, p))
                      setAberto('')
                    }}
                  >
                    {NOME_DO_PAPEL[p]}
                  </button>
                ))}
                {!souEu && (
                  <BotaoDoisToques className="pilula perigo" confirmacao="Tirar mesmo?" aoConfirmar={() => gravando(tirarMembro(db, grupo, m.uid))}>
                    Tirar do grupo
                  </BotaoDoisToques>
                )}
              </div>
            )}
          </div>
        )
      })}
      <div className="cartao legenda">
        <span>
          <b>Dono:</b> tudo, inclusive aprovar gente, corrigir e apagar jogos.
        </span>
        <span>
          <b>Condutor:</b> conduz jogos do próprio celular e cuida dos jogadores e apelidos.
        </span>
        <span>
          <b>Só ver:</b> vê o ranking e o histórico.
        </span>
      </div>
    </>
  )
}
