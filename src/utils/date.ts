import { differenceInDays, differenceInMinutes, differenceInSeconds } from "date-fns";
import { eachDayOfInterval, isSunday, startOfDay, subDays } from "date-fns";
import { couple } from "../data/couple";
import { useEffect, useState } from "react";

export function getCoupleStartDate() {
    return new Date(
        couple.startYear,
        couple.startMonth - 1,
        couple.startDay
    );
}

export function getSecondsTogether() {
    const startDate = getCoupleStartDate();
    const now = new Date();

    return differenceInSeconds(now, startDate);
}

export function getMinutesTogether() {
    const startDate = getCoupleStartDate();
    const now = new Date();

    return differenceInMinutes(now, startDate);
}

// PARA WE IN NUMBERS STORY
export function getDaysTogether() {
    const startDate = getCoupleStartDate();
    const now = new Date();

    return differenceInDays(now, startDate);
}

export function getWeekendsTogether(): number {
    const startDate = startOfDay(getCoupleStartDate());
    const now = startOfDay(new Date());

    // Se a data inicial for hoje ou no futuro, não há finais de semana completos
    if (startDate >= now) return 0;

    // Pega todos os dias do intervalo
    const days = eachDayOfInterval({ start: startDate, end: now });

    // Filtra apenas os domingos cujo sábado anterior também faz parte do período
    const completedWeekends = days.filter((day) => {
        if (!isSunday(day)) return false;
        
        const correspondingSaturday = subDays(day, 1);
        return correspondingSaturday >= startDate;
    });

    return completedWeekends.length;
}

export function getFullMoonDaysTogether(): number {
    const now = new Date();
    
    // 29 de julho de 2026 às 11:37 (Horário de Brasília -03:00)
    // Obs.: mês 6 = julho
    const firstFullMoon = new Date('2026-07-29T11:37:00-03:00').getTime();
    
    // Duração média do mês sinódico em milissegundos (29.530588 dias)
    const lunarCycleMs = 29.530588 * 24 * 60 * 60 * 1000;

    let count = 0;
    let currentFullMoon = firstFullMoon;

    while (currentFullMoon <= now.getTime()) {
        count++;
        currentFullMoon += lunarCycleMs;
    }

    return count;
}


// próxima primeira mudança de estação depois do início do namoro: 21 de junho de 2026
export function getSeasonsTogether(): number {
    const now = new Date();
    // 17 de julho de 2026 (mês 6 = Julho, pois Janeiro é 0)
    const relationshipStart = new Date(
        couple.startYear,
        couple.startMonth - 1,
        couple.startDay
    );

    if (now < relationshipStart) return 0;

    // Datas reais dos equinócios e solstícios (início de cada estação)
    // Outono (~20/mar), Inverno (~21/jun), Primavera (~22/set), Verão (~21/dez)
    const startYear = relationshipStart.getFullYear();
    const currentYear = now.getFullYear();
    const seasonStarts: Date[] = [];

    for (let year = startYear; year <= currentYear; year++) {
        seasonStarts.push(
            new Date(year, 2, 20), // 20 de Março (Outono)
            new Date(year, 5, 21), // 21 de Junho (Inverno)
            new Date(year, 8, 22), // 22 de Setembro (Primavera)
            new Date(year, 11, 21) // 21 de Dezembro (Verão)
        );
    }

    // Começa em 1 para incluir a estação que já estava em andamento em 17/07/2026 (Inverno)
    let seasonsPassed = 1;

    for (const seasonDate of seasonStarts) {
        // Soma +1 para cada nova estação que começou entre o início e hoje
        if (seasonDate > relationshipStart && seasonDate <= now) {
            seasonsPassed++;
        }
    }

    return seasonsPassed;
}


export function getHeartbeatsTogether() {
    const startDate = getCoupleStartDate();
    const now = new Date();


    return Math.floor(differenceInMinutes(now, startDate) * 70); // 70 batimentos por minuto
}

export function useAnimatedNumber(target: number, duration = 1500) {
    const [value, setValue] = useState(0);

    useEffect(() => {
        let animationFrame: number;
        const startTime = performance.now();

        function animate(currentTime: number) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease out: começa rápido e desacelera no final
            const easedProgress = 1 - Math.pow(1 - progress, 3);

            setValue(Math.floor(target * easedProgress));

            if (progress < 1) {
                animationFrame = requestAnimationFrame(animate);
            }
        }

        animationFrame = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(animationFrame);
        };
    }, [target, duration]);

    return value;
}

export function getMonthName(monthNumber: number): string {
    const date = new Date(0);
    date.setUTCMonth(monthNumber - 1);
    return date.toLocaleString("pt-BR", { month: "long" });
}

export function getMusicPlayedTimes() {
    const musicTimeInSeconds = 5 * 60 + 53; // 5 minutos e 53 segundos
    return Math.floor(getSecondsTogether() / musicTimeInSeconds);
}

export function getMoonPhase(
    day: number,
    month: number,
    year: number
) {
    const date = new Date(
        year,
        month - 1,
        day,
        12,
        0,
        0
    );

    /*
     * Data de referência de uma Lua Nova.
     */
    const knownNewMoon =
        new Date("2000-01-06T18:14:00Z");

    const synodicMonth = 29.530588853;

    const difference =
        date.getTime() -
        knownNewMoon.getTime();

    const days =
        difference / (1000 * 60 * 60 * 24);

    let phase =
        (days % synodicMonth) /
        synodicMonth;

    if (phase < 0) {
        phase += 1;
    }

    const illumination =
        (1 -
            Math.cos(
                phase * Math.PI * 2
            )) /
        2;

    return {
        phase,
        illumination,
    };
}

export function getMoonPhaseName(
    phase: number
) {
    if (phase < 0.0625) {
        return "NOVA";
    }

    if (phase < 0.1875) {
        return "CRESCENTE";
    }

    if (phase < 0.3125) {
        return "CRESCENTE";
    }

    if (phase < 0.4375) {
        return "CRESCENTE";
    }

    if (phase < 0.5625) {
        return "CHEIA";
    }

    if (phase < 0.6875) {
        return "MINGUANTE";
    }

    if (phase < 0.8125) {
        return "MINGUANTE";
    }

    if (phase < 0.9375) {
        return "MINGUANTE";
    }

    return "NOVA";
}