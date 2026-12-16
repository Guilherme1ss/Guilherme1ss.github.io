const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

const agora = new Date();
agora.setHours(agora.getHours() - 3);

const diaDaSemana = DIAS[agora.getDay()];
const hora = agora.getHours();

setVariable("dia_semana", diaDaSemana);
setVariable("hora", hora);
