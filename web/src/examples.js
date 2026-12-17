const es = {
  install: 'npm install uy-docs',
  basic: `import { parseCi, normalizeTelefono, maskCi } from 'uy-docs';

parseCi('1.234.567-2').value.canonical; // '12345672'
normalizeTelefono('099 123 456');       // '+59899123456'
maskCi('12345672');                     // '1.234.***-*'`,
  form: `import { formatAsYouTypeCi, parseCi } from 'uy-docs/ci';

const field = document.querySelector('#ci');
field.addEventListener('input', (event) => {
  if (event.inputType.startsWith('delete')) return;
  field.value = formatAsYouTypeCi(field.value);
});
field.addEventListener('change', () => {
  const result = parseCi(field.value);
  field.setCustomValidity(result.ok ? '' : 'Cédula no válida');
  field.reportValidity();
});`,
  express: `import express from 'express';
import { parseCi } from 'uy-docs/ci';

const app = express();
app.use(express.json());

app.post('/clientes', (req, res) => {
  const ci = parseCi(req.body?.ci);
  if (!ci.ok) return res.status(422).json({ ci: ci.error.code });
  // Almacenar ci.value.canonical
  res.sendStatus(201);
});`,
  discord: `import { Events, MessageFlags } from 'discord.js';
import { maskCi, parseCi } from 'uy-docs/ci';

// client y el comando /ci (opción "numero") pertenecen a su bot.
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== 'ci') return;
  const input = interaction.options.getString('numero', true);
  await interaction.reply({
    content: parseCi(input).ok ? \`Correcta: \${maskCi(input)}\` : 'Verifique el número.',
    flags: MessageFlags.Ephemeral,
  });
});`,
  cli: `npx uy-docs ci 1.234.567-2
npx uy-docs tel 099 123 456 --mask`,
};

const en = {
  install: 'npm install uy-docs',
  basic: `import { parseCi, normalizeTelefono, maskCi } from 'uy-docs';

parseCi('1.234.567-2').value.canonical; // '12345672'
normalizeTelefono('099 123 456');       // '+59899123456'
maskCi('12345672');                     // '1.234.***-*'`,
  form: `import { formatAsYouTypeCi, parseCi } from 'uy-docs/ci';

const field = document.querySelector('#ci');
field.addEventListener('input', (event) => {
  if (event.inputType.startsWith('delete')) return;
  field.value = formatAsYouTypeCi(field.value);
});
field.addEventListener('change', () => {
  const result = parseCi(field.value);
  field.setCustomValidity(result.ok ? '' : 'Invalid cedula number');
  field.reportValidity();
});`,
  express: `import express from 'express';
import { parseCi } from 'uy-docs/ci';

const app = express();
app.use(express.json());

app.post('/customers', (req, res) => {
  const ci = parseCi(req.body?.ci);
  if (!ci.ok) return res.status(422).json({ ci: ci.error.code });
  // Persist ci.value.canonical
  res.sendStatus(201);
});`,
  discord: `import { Events, MessageFlags } from 'discord.js';
import { maskCi, parseCi } from 'uy-docs/ci';

// client and the /ci command (option "number") belong to your bot.
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== 'ci') return;
  const input = interaction.options.getString('number', true);
  await interaction.reply({
    content: parseCi(input).ok ? \`Valid: \${maskCi(input)}\` : 'Check the number.',
    flags: MessageFlags.Ephemeral,
  });
});`,
  cli: `npx uy-docs ci 1.234.567-2
npx uy-docs tel 099 123 456 --mask`,
};

export const EXAMPLES = { es, en };
