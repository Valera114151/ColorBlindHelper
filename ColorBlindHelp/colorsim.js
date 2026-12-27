function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return [h * 360, s * 100, l * 100];
}

function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;

    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;

    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; b = 0; }
    else if (h < 120) { r = x; g = c; b = 0; }
    else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; }
    else if (h < 300) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }

    return [
        Math.round((r + m) * 255),
        Math.round((g + m) * 255),
        Math.round((b + m) * 255)
    ];
}

function srgbToLinear(c) {
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c) {
    c = c < 0 ? 0 : (c > 1 ? 1 : c);
    return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
}

function simulateByTables(r, g, b, type) {
    const [h, s, l] = rgbToHsl(r, g, b);

    if (s < 10 || l < 4 || l > 96) {
        const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        return [gray, gray, gray];
    }

    let nh = h, ns = s, nl = l;

    if (type === "protan") {
        if (h < 20 || h >= 335) {
            nh = 34;
            ns = s * 0.42;
            nl = l < 18 ? l * 0.35 : l * 0.62;
        } else if (h < 42) {
            nh = 38;
            ns = s * 0.42;
            nl = l * 0.68;
        } else if (h < 75) {
            nh = 52;
            ns = s * 0.35;
            nl = l * 0.82;
        } else if (h < 165) {
            nh = l < 35 ? 34 : 54;
            ns = s * (l < 35 ? 0.28 : 0.34);
            nl = l * 0.8;
        } else if (h < 205) {
            nh = 204;
            ns = s * 0.4;
            nl = l + (100 - l) * 0.22;
        } else if (h < 255) {
            nh = h;
            ns = s * 0.96;
            nl = l;
        } else if (h < 305) {
            nh = 232;
            ns = s * 0.88;
            nl = l * 0.95;
        } else {
            nh = 235;
            ns = s * 0.25;
            nl = l * 0.82;
        }
    } else if (type === "deutan") {
        if (h < 20 || h >= 335) {
            if (l < 35) {
                nh = 30;
                ns = s * 0.28;
                nl = l * 0.65;
            } else {
                nh = 43;
                ns = s * 0.42;
                nl = l * 0.78;
            }
        } else if (h < 42) {
            nh = 44;
            ns = s * 0.42;
            nl = l * 0.82;
        } else if (h < 75) {
            nh = 48;
            ns = s * 0.4;
            nl = l * 0.86;
        } else if (h < 165) {
            if (l > 65) {
                nh = 48;
                ns = s * 0.36;
                nl = l * 0.92 + 4;
            } else if (l <= 35) {
                nh = 52;
                ns = s * 0.26;
                nl = l * 0.76;
            } else {
                nh = 45;
                ns = s * 0.36;
                nl = l * 0.8;
            }
        } else if (h < 200) {
            nh = 216;
            ns = s * 0.44;
            nl = l * 0.94;
        } else if (h < 255) {
            nh = h;
            ns = s * 0.96;
            nl = l;
        } else if (h < 305) {
            nh = 236;
            ns = s * 0.78;
            nl = l * 0.95;
        } else {
            nh = 42;
            ns = s * 0.24;
            nl = l * 0.84;
        }
    } else if (type === "tritan") {
        if (h < 20 || h >= 335) {
            nh = h >= 335 ? 355 : 18;
            ns = s * 0.84;
            nl = l * 0.96;
        } else if (h < 42) {
            nh = 22;
            ns = s * 0.78;
            nl = l * 0.94;
        } else if (h < 75) {
            nh = 55;
            ns = s * 0.34;
            nl = l + (100 - l) * 0.35;
        } else if (h < 105) {
            nh = 60;
            ns = s * 0.3;
            nl = l + (100 - l) * 0.3;
        } else if (h < 165) {
            nh = 155;
            ns = s * 0.52;
            nl = l * 0.95;
        } else if (h < 200) {
            nh = 192;
            ns = s * 0.24;
            nl = l * 0.9;
        } else if (h < 255) {
            nh = 195;
            ns = s * 0.34;
            nl = l * 0.9;
        } else {
            nh = 350;
            ns = s * 0.65;
            nl = l * 0.94;
        }
    }

    return hslToRgb(nh, ns, nl);
}

function daltonizePixel(r, g, b, type, strength) {
    const sim = simulateByTables(r, g, b, type);
    const [h, s, l] = rgbToHsl(r, g, b);

    let tr = r, tg = g, tb = b;

    if (s >= 10 && l >= 4 && l <= 96) {
        if (type === "protan") {
            if (h < 20 || h >= 335) {
                const boost = (100 - l) * 0.22;
                [tr, tg, tb] = hslToRgb(28, clamp(s * 1.15, 0, 100), clamp(l + boost, 12, 88));
                tb = clamp(Math.round(tb + (255 - sim[2]) * 0.78 + (r - g) * 0.25), 0, 255);
            } else if (h >= 75 && h < 165) {
                [tr, tg, tb] = hslToRgb(168, clamp(s * 0.95, 0, 100), clamp(l * 0.72, 10, 75));
                tr = clamp(Math.round(tr + (r - g) * 0.35), 0, 255);
            } else if (h >= 165 && h < 255) {
                [tr, tg, tb] = hslToRgb(230, clamp(s * 1.2, 0, 100), clamp(l * 0.9, 8, 88));
            } else if (h >= 255) {
                [tr, tg, tb] = hslToRgb(280, clamp(s * 1.15, 0, 100), clamp(l, 12, 88));
            } else {
                [tr, tg, tb] = hslToRgb(48, clamp(s * 0.9, 0, 100), clamp(l * 0.85, 10, 85));
            }
        } else if (type === "deutan") {
            if (h < 20 || h >= 335) {
                [tr, tg, tb] = hslToRgb(24, clamp(s * 1.2, 0, 100), clamp(l + (100 - l) * 0.18, 12, 88));
                tb = clamp(Math.round(tb + (r - g) * 0.82), 0, 255);
            } else if (h >= 75 && h < 165) {
                [tr, tg, tb] = hslToRgb(165, clamp(s * 0.95, 0, 100), clamp(l * 0.68, 10, 72));
                tb = clamp(Math.round(tb + (g - r) * 0.65), 0, 255);
            } else if (h >= 165 && h < 255) {
                [tr, tg, tb] = hslToRgb(225, clamp(s * 1.2, 0, 100), clamp(l * 0.9, 8, 88));
            } else if (h >= 255) {
                [tr, tg, tb] = hslToRgb(285, clamp(s * 1.15, 0, 100), clamp(l, 12, 88));
            } else {
                [tr, tg, tb] = hslToRgb(50, clamp(s * 0.95, 0, 100), clamp(l * 0.82, 10, 85));
            }
        } else if (type === "tritan") {
            if (h >= 165 && h < 255) {
                [tr, tg, tb] = hslToRgb(258, clamp(s * 1.35, 0, 100), clamp(l * 0.65, 10, 65));
                tr = clamp(Math.round(tr + (b - g) * 0.45), 0, 255);
            } else if (h >= 42 && h < 105) {
                [tr, tg, tb] = hslToRgb(42, clamp(s * 1.25, 0, 100), clamp(l * 0.58, 12, 65));
            } else if (h >= 105 && h < 165) {
                [tr, tg, tb] = hslToRgb(132, clamp(s * 1.15, 0, 100), clamp(l * 0.8, 12, 82));
            } else if (h >= 255) {
                [tr, tg, tb] = hslToRgb(325, clamp(s * 1.25, 0, 100), clamp(l * 0.78, 12, 82));
            } else {
                [tr, tg, tb] = hslToRgb(14, clamp(s * 1.15, 0, 100), clamp(l, 12, 88));
            }
        }
    }

    const mix = (a, bVal) => Math.round(a * (1 - strength) + bVal * strength);
    return [mix(sim[0], tr), mix(sim[1], tg), mix(sim[2], tb)];
}

function enhancePixel(r, g, b, type, strength) {
    const [h, s, l] = rgbToHsl(r, g, b);
    if (s < 10 || l < 4 || l > 96) return [r, g, b];

    let nh = h, ns = s, nl = l;

    if (type === "protan") {
        if (h < 20 || h >= 335) {
            nh = 18;
            ns = clamp(s * 1.25, 0, 100);
            nl = clamp(l * 1.18 + 8, 15, 88);
        } else if (h >= 75 && h < 165) {
            nh = 152;
            ns = clamp(s * 1.1, 0, 100);
            nl = clamp(l * 0.8, 10, 75);
        } else if (h >= 165 && h < 205) {
            nh = 218;
            ns = clamp(s * 1.25, 0, 100);
            nl = clamp(l * 0.88, 10, 85);
        } else if (h >= 255 && h < 305) {
            nh = 285;
            ns = clamp(s * 1.2, 0, 100);
        }
    } else if (type === "deutan") {
        if (h < 20 || h >= 335) {
            nh = 16;
            ns = clamp(s * 1.3, 0, 100);
            nl = clamp(l * 1.22 + 8, 15, 88);
        } else if (h >= 75 && h < 165) {
            nh = 148;
            ns = clamp(s * 1.15, 0, 100);
            nl = clamp(l * 0.78, 10, 72);
        } else if (h >= 165 && h < 205) {
            nh = 220;
            ns = clamp(s * 1.25, 0, 100);
            nl = clamp(l * 0.88, 10, 85);
        } else if (h >= 255 && h < 305) {
            nh = 286;
            ns = clamp(s * 1.2, 0, 100);
        }
    } else if (type === "tritan") {
        if (h >= 165 && h < 255) {
            nh = 262;
            ns = clamp(s * 1.4, 0, 100);
            nl = clamp(l * 0.72, 10, 72);
        } else if (h >= 42 && h < 105) {
            nh = 40;
            ns = clamp(s * 1.35, 0, 100);
            nl = clamp(l * 0.65, 15, 68);
        } else if (h >= 105 && h < 165) {
            nh = 130;
            ns = clamp(s * 1.2, 0, 100);
            nl = clamp(l * 0.85, 12, 82);
        } else if (h >= 255) {
            nh = 324;
            ns = clamp(s * 1.3, 0, 100);
            nl = clamp(l * 0.8, 12, 82);
        } else {
            nh = 12;
            ns = clamp(s * 1.2, 0, 100);
        }
    }

    const target = hslToRgb(nh, ns, nl);
    const mix = (a, bVal) => Math.round(a * (1 - strength) + bVal * strength);
    return [mix(r, target[0]), mix(g, target[1]), mix(b, target[2])];
}

function processImageData(imageData, options) {
    const { mode, type, strength } = options;
    const pixels = imageData.data;

    for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];

        let out;
        if (mode === "daltonize") {
            out = daltonizePixel(r, g, b, type, strength);
        } else if (mode === "enhance") {
            out = enhancePixel(r, g, b, type, strength);
        } else {
            out = [r, g, b];
        }

        pixels[i]     = clamp(Math.round(out[0]), 0, 255);
        pixels[i + 1] = clamp(Math.round(out[1]), 0, 255);
        pixels[i + 2] = clamp(Math.round(out[2]), 0, 255);
        pixels[i + 3] = 255;
    }

    return imageData;
}

function getColorName(r, g, b) {
    const [h, s, l] = rgbToHsl(r, g, b);

    if (l < 8) return "Чёрный";
    if (l > 92 && s < 15) return "Белый";
    if (s < 12) return l < 35 ? "Тёмно-серый" : (l > 68 ? "Светло-серый" : "Серый");

    let base;
    if (h < 15 || h >= 342) base = "Красный";
    else if (h < 38) base = l < 38 ? "Коричневый" : "Оранжевый";
    else if (h < 66) base = (l < 42 || s < 45) ? "Оливковый / хаки" : "Жёлтый";
    else if (h < 95) base = "Салатовый / жёлто-зелёный";
    else if (h < 165) base = "Зелёный";
    else if (h < 198) base = "Сине-зелёный / бирюзовый";
    else if (h < 215) base = "Голубой";
    else if (h < 255) base = "Синий";
    else if (h < 290) base = "Фиолетовый";
    else if (h < 330) base = "Пурпурный";
    else base = "Розовый / малиновый";

    let prefix = "";
    if (l < 28) prefix = "Тёмный ";
    else if (l > 76) prefix = "Светлый ";

    return prefix + base;
}

function getPerceptionDescription(r, g, b, type) {
    const [h, s, l] = rgbToHsl(r, g, b);

    if (l < 8) return "Чёрный — воспринимается как чёрный.";
    if (l > 92 && s < 15) return "Белый — воспринимается как белый.";
    if (s < 12) return l < 35 ? "Тёмно-серый — воспринимается как тёмно-серый." : (l > 68 ? "Светло-серый — воспринимается как светло-серый." : "Серый — воспринимается как серый.");

    const isRed = (h < 15 || h >= 342);
    const isDarkRed = isRed && l < 40;
    const isBrightRed = isRed && l >= 40;

    const isOrangeBrown = (h >= 15 && h < 38);
    const isYellowOlive = (h >= 38 && h < 66);
    const isLettuce = (h >= 66 && h < 95);
    const isPureGreen = (h >= 95 && h < 165);
    const isDarkGreen = isPureGreen && l < 35;
    const isBrightGreen = isPureGreen && l >= 35;
    const isCyan = (h >= 165 && h < 198);
    const isLightBlue = (h >= 198 && h < 215);
    const isBlue = (h >= 215 && h < 255);
    const isViolet = (h >= 255 && h < 290);
    const isMagenta = (h >= 290 && h < 342);

    if (type === "deutan") {
        if (isBrightRed) return "Ярко-красный → приглушённый охристо-коричневый, серовато-жёлтый. Красный и зелёный часто путаются.";
        if (isDarkRed) return "Тёмно-красный → тёмно-серо-коричневый. Красный и зелёный часто путаются.";
        if (isBrightGreen) return "Яркий зелёный → тусклый серовато-жёлтый / охристо-коричневый. Часто путается с красным и коричневым.";
        if (isDarkGreen) return "Тёмно-зелёный → серо-оливковый. Часто путается с красным и коричневым.";
        if (isLettuce) return "Салатовый → бледно-бежево-жёлтый. Часто путается с красным и коричневым.";
        if (isCyan) return "Сине-зелёные и бирюзовые оттенки могут сдвигаться к синему или сероватому.";
        if (isLightBlue || isBlue) return "Синий в основном остаётся синим.";
        if (isViolet) return "Фиолетовый иногда путается с синим.";
        if (isMagenta) return "Пурпурный/розовый сдвигается к серовато-жёлтому/бежевому и путается с красным.";
        if (isOrangeBrown || isYellowOlive) return "Охристо-коричневый и серовато-жёлтый; путается с красным и зелёным.";
    }

    if (type === "protan") {
        if (isRed) {
            if (l < 22) return "Красный выглядит темнее и менее ярким: в тёмных оттенках почти чёрный или тёмно-коричневый.";
            return "Красный выглядит темнее и менее ярким, чем для обычного человека: часто как тёмно-коричневый, оливково-серый. Красные огни кажутся тусклее.";
        }
        if (isDarkGreen) return "Тёмно-зелёный может уходить в тёмный серо-коричневый.";
        if (isPureGreen || isLettuce) return "Зелёный → оливково-серый / желтовато-серый, менее насыщенный. Красно-зелёные пары плохо различаются.";
        if (isLightBlue || isCyan) return "Голубой/бирюзовый могут казаться бледнее и серее.";
        if (isBlue) return "Синий в целом сохраняется как синий — сине-жёлтая ось не страдает.";
        if (isViolet || isMagenta) return "Фиолетовый кажется более синим, потому что теряется красная составляющая.";
        if (isOrangeBrown || isYellowOlive) return "Уходит в оливково-серый / желтовато-серый, менее насыщенный.";
    }

    if (type === "tritan") {
        if (isRed || isOrangeBrown) return "Красный в целом различается неплохо, но может казаться розоватым/оранжеватым; основные проблемы — с синим и жёлтым.";
        if (isCyan) return "Сине-зелёный/бирюзовый трудно отличить от зелёного или серого.";
        if (isLightBlue || isBlue) return "Чистый синий → серовато-голубой или зеленовато-синий, менее насыщенный.";
        if (isPureGreen) return "Зелёный в целом узнаётся как зелёный, чистый зелёный может казаться чуть более голубоватым или серовато-зелёным.";
        if (isLettuce || isYellowOlive) return "Жёлто-зелёные оттенки сдвигаются к бледно-жёлтому / сероватому; главная путаница — с жёлтым и розовым.";
        if (isViolet || isMagenta) return "Фиолетовый и пурпурный могут казаться красноватыми/розовыми.";
    }

    return "Обычное восприятие цвета.";
}