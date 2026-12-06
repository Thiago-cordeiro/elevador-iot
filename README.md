# Elevador

Aplicativo Expo / React Native para um elevador acadêmico com IoT. Uma única tela, três botões redondos e um visor do andar atual. Funciona em Android, iOS e web.

## Interface de vidro

O visor e os botões compartilham o componente `GlassSurface` e os tokens em `src/constants/glass-theme.ts`. Em iOS compatível, usam Liquid Glass nativo com `expo-glass-effect`. Nas demais plataformas, usam `expo-blur`, transparência e reflexos. No Android, as superfícies compartilham uma captura do fundo e só ativam o desfoque nativo no Android 12 ou superior para preservar o desempenho. A opção Reduzir Transparência do iOS troca o vidro por superfícies sólidas.

## Executar

```sh
npm install
npx expo start
```

Use `npx expo start --web` para abrir no navegador.

## Simulação

Sem URL de API configurada, o app inicia no primeiro andar da lista e simula a viagem, incluindo os andares intermediários. O botão de destino acende durante o movimento. Ao chegar, o andar atual fica aceso. Os botões ficam bloqueados durante a viagem; não há fila de chamadas.

## Alterar os andares

Edite `floors` em `src/config/elevator.ts`, sempre em ordem crescente:

```ts
floors: [1, 2, 3, 4, 5] as readonly number[],
```

A tela se adapta à lista e permite rolagem. Para incluir o térreo, use `[0, 1, 2]`. O tempo de simulação por andar está em `travelTimePerFloorMs`.

## Conectar a API

Copie `.env.example` para `.env` e preencha a URL base, sem `/status` ou `/move`:

```dotenv
EXPO_PUBLIC_ELEVATOR_API_URL=https://seu-servidor.example/api/elevador
```

Recarregue o app depois de alterar o `.env`. Vazio ativa a simulação; preenchido ativa a API real. Se a API cair, o app informa a falha e tenta reconectar automaticamente, sem substituir os dados reais por uma simulação. No modo real, o andar exibido vem apenas da resposta do servidor.

Como o endpoint ainda não existe, este é o **contrato provisório** preparado:

### Consultar estado

`GET /status` → `200 OK` com JSON:

```json
{ "currentFloor": 1, "targetFloor": null }
```

Durante uma viagem para o terceiro andar:

```json
{ "currentFloor": 2, "targetFloor": 3 }
```

`currentFloor` deve ser um número da lista configurada. `targetFloor` deve ser um número da lista ou `null` quando parado. O app consulta o estado a cada 750 ms após concluir a consulta anterior.

### Solicitar destino

`POST /move`, com `Content-Type: application/json`:

```json
{ "floor": 3 }
```

Retorne uma resposta de sucesso `2xx` (por exemplo, `204 No Content`) e atualize o estado consultado por `/status`. O corpo da resposta do comando é ignorado. O app não repete o POST automaticamente se a resposta falhar.

Os caminhos ficam em `src/config/elevator.ts`. Para outro formato de requisição ou resposta, adapte apenas `src/services/elevator.ts`.

No celular físico, use um endereço acessível pela rede do aparelho; `localhost` aponta para o próprio celular. Para testar no navegador com API em outro domínio, o servidor precisa permitir CORS. Prefira HTTPS, compatível com as restrições de rede padrão de Android e iOS.

## Verificações

```sh
npx expo lint
npx tsc --noEmit
node --test tests/elevator-simulator.test.mjs
```

Os testes do simulador usam o suporte nativo a TypeScript do Node 24, sem dependências adicionais.
