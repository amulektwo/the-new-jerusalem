import * as THREE from 'three';

// ============================================================================
// NJ2-STAGE10-CELESTIAL-SKY-HORIZON-SURPASS-20261224
// Matches and surpasses Classic NJ's iconic sky & 360° panoramic horizon:
//   1. 3-panel stitched panoramic alpine mountain & terraced-city horizon
//      (306f.webp, 9553.webp, 9f0f.webp) + exact 16-bit 2172x1 crest matte
//      mounted cleanly behind all 12 Sister Cities (R = 2320m, center [0,-22,-290]).
//   2. 8 animated cascading mountain waterfalls + plunge mist + surface wakes
//      mapped onto exact panorama panel bearings (1 merged draw).
//   3. Continuous outer perimeter arched pearl-marble & gold bridge ring with
//      12 domed harbor pavilions linking all 12 Sister Cities (1 merged draw).
//   4. Surpass-grade Sea of Glass shader ray-intersecting the 3-panel panorama
//      with multi-octave animated ripple distortion for mirror reflections.
//   5. Living Celestial Sky Dome with 2048x2048 stereographic star/constellation/
//      dual-spiral-galaxy atlas, animated silk aurora ribbons, sculpted clouds,
//      banded celestial planet, default Celestial Pearl daylight, and a full
//      Starlit Night Sanctuary realm + HUD Day/Night quick toggle.
//   6. Retires flat low-poly SkyRebuild_FarShore3D & SkyRebuild_Stars -> NET +0 DRAWS!
// ============================================================================

const SKYLINE_HI_B64 = 'rriX/664l/+tuJf/rLiX/6u4l/+quJf/qbiX/6i4lv+nuJb/p7iW/6e4lv+nuZX/p7mV/6a5lf+luZX/pLmV/6S5lf+kuZX/pLmV/6W5lf+muJX/p7eV/6i3lf+ptpb/qbaW/6m2lv+ptpb/qbaW/6m2lv+ptZb/qbSW/6mzlv+os5b/p7OW/6azl/+ls5f/pLOX/6OzmP+ispn/orKa/6Gxm/+hsJz/oa+c/6Gvm/+grpr/oK6Z/6CumP+grpf/n66W/5+ulf+erpX/nq6V/56ulf+erpX/nq6V/56tlf+erJX/n6yV/6Crlf+hq5X/oquW/6Oqlv+jqpf/o6mX/6Kpl/+hqJf/oaiY/6GonP+hqJ//oaik/6Gopf+gqKX/n6il/5+opf+fqKH/n6ed/56nmf+eppf/nqaW/52mlf+dp5P/naeS/52nkv+dp5L/naiU/52nlf+dp5b/naeX/56nmP+fp5n/oKiZ/6GomP+iqJf/o6mW/6Splf+lqZT/paqT/6Wqkv+lqpH/paqQ/6SpkP+jqZD/oqmQ/6GqkP+hqpH/oaqS/6Grk/+hq5P/oayU/6KslP+irJX/o6yV/6Sslv+lrJb/pq2W/6etlv+orZf/qa6X/6qul/+rrpf/rK6X/62ul/+urpj/r66Z/7Cvnv+xr57/sq+g/7Ovo/+zr6P/s7Cj/7Owo/+zsJj/srCY/7Gwl/+wsJf/sa+X/7Kvl/+yr5f/sq6X/7Kumf+zrpr/s66b/7OunP+zrp3/tK2e/7Wtn/+2raD/t62h/7esof+3rKL/t6ym/7ispv+4rKb/uayn/7msp/+5rKn/uKys/7issf+5q7L/uqu2/7urtv+8q7b/vau1/76qsv+/qq//wKqs/8GqqP/Bqqb/wKqm/7+qpv++qab/vqmm/76opf++qJz/vqic/76om/+/qJr/v6ea/7+nm/+/p5z/wKec/8GnnP/Bp5v/waea/8Gnmf/Bp5j/wqeX/8Kmlv/DppX/xKaU/8Smk//DppL/wqWS/8Glkv/ApZL/v6WS/76lkv+9pZL/vKWS/7ulkv+7pZL/u6WS/7ukkf+7pJD/uqOP/7mij/+4oo//t6GP/7ehkP+4oZH/uKGS/7ehk/+2oZT/taGV/7Shlv+zoZf/sqGY/7Ghmf+woJr/r6Cb/6+gnP+vn5z/r56c/6+enP+vnZ3/r52e/6+cof+vnKX/r5yp/7Ccqv+wnKr/sJur/6+bq/+um6r/rZup/6ybpv+rm6P/qpuf/6qbnv+qm5v/qZub/6mbm/+pm5v/qZuZ/6mblP+pm5P/qJuS/6ibkf+nm5L/p5uT/6eck/+nnJP/p5yS/6eckf+nnJD/p5yP/6acjv+mm43/ppuM/6ebi/+omor/qZqJ/6qZiv+rmYr/q5mK/6uYiv+rmIr/q5iK/6qYiv+pmIr/qZiK/6mXi/+pl4z/qZeN/6iXjv+ol47/qJeO/6iXjf+ol43/qJeM/6mXi/+pl4r/qpeJ/6uXiP+sl4f/rZiG/66Yhv+vmIb/sJiG/7GZhv+xmYX/sZqF/7Gahf+ymoX/spqF/7Gbhf+wm4X/r5uF/66bhf+tm4X/rJuG/6ubhv+rm4b/rJuH/6yaiP+rmon/qpqK/6mai/+pmoz/qpqN/6uajv+smo7/rZqO/66ajv+umo7/rpqO/62ajv+sm43/q5uN/6qbjf+pm43/qJuN/6ebjP+mnIz/pZyM/6ScjP+jnIz/opyL/6Gci/+gnIv/n5yL/56ci/+dnIv/nJyL/5uci/+anIz/mZyM/5idjP+XnY3/lp2N/5adjf+WnY3/lp2N/5adjf+WnI3/lpyN/5acjf+WnI3/lZuO/5Wbjv+Vm4//lZqP/5Saj/+TmY//k5mQ/5OZkP+TmJD/k5iR/5OYkf+SmJH/kpiR/5KYkP+SmJD/kZeQ/5GXj/+Rl4//kZeP/5CXjv+Ql47/kZeN/5KXjf+Tl43/lJeN/5WXjf+Wlo3/l5aN/5eVjP+WlIz/lZSL/5STi/+Tk4r/kpKK/5GSiv+Rkor/kZKK/5KSi/+Skov/kpKL/5OSi/+Tkov/lJKK/5WSiv+VkYn/lZGI/5WQiP+UkIn/k4+K/5KPi/+Sj4v/ko6L/5GOi/+RjYv/ko2K/5KNiv+SjYn/ko2J/5OMif+Ti4j/lIuI/5SKiP+Vioj/loqI/5eJiP+YiYj/mYmI/5mJiP+ZiIj/mYiI/5mJif+ZiYn/mYmJ/5mJif+ZiYj/mYmI/5mJiP+ZiYj/momI/5uJiP+ciYj/nYiI/56IiP+fiIj/n4iI/5+IiP+fiIj/n4iH/56Ih/+diIf/nImH/5uJh/+aiYf/mYmH/5iIh/+YiIf/mIiH/5iIh/+YiIf/mIeI/5iHiP+Yhoj/l4aJ/5aFif+VhYn/lIWJ/5OEif+ShIj/koOI/5KDiP+Sg4j/koKJ/5KCif+Sgon/kYKJ/5GBiv+RgYr/kIGK/4+Biv+OgYr/joCL/46Ai/+OgIv/joCL/46Aiv+OgIr/joCJ/46Aif+Of4j/jn+I/45/h/+Of4b/jX+F/41/hP+Nf4T/jH+F/4t/hv+Lf4j/i4CI/4uAiP+LgIj/i4CI/4yAiP+MgIj/jYCI/42Ah/+NgIf/jYCH/4yBh/+MgYb/jIGF/4yChf+MgoX/jIKF/4yChv+Lgob/ioKG/4mChv+IgYb/iICH/4d/h/+Hfof/hn2H/4Z8h/+Ge4f/hnqH/4Z5hv+GeIX/hneF/4Z2hf+GdYX/hnSF/4Zzhf+GcoX/hnGG/4Zwhv+Hb4b/iG6G/4lthv+KbIX/i2uF/4xqhf+NaYX/jWiG/41nhv+NZob/jWWG/41khv+NY4b/jWKG/41hhf+NYIX/jF+F/4tehf+KXYT/iVyE/4hbg/+GWoP/hVmD/4RYgv+DV4L/gleC/4JXgv+CV4L/gleC/4FXgv+BVoL/gVaD/4FXg/+BV4T/gVaE/4FWhf+BVoX/gVeG/4FXhv+BV4b/gFeG/4BXhv+AVob/gFaG/4BXhv+AV4b/gFeG/4BWh/9/Vof/f1aH/39WiP9/Voj/flaJ/35Xif9+WIn/fVmJ/31Zif99WIj/fVeI/31XiP99WIj/fVmH/31ahv99WoX/fVqE/31ag/99WoL/fFqB/3xagP98Wn//fFp+/3xafv98Wn7/fFp+/3xZf/98WYD/e1mB/3tagv97WoL/elmC/3pZgv96WYL/elmC/3pZgv96WYP/eVmD/3lZg/95WYP/elqD/3pag/96WoP/elqD/3pagv96WoL/elqC/3tagv97WoH/e1qB/3tagf97WoH/e1qB/3tagf97WoH/fFqB/3xbgf98XIH/fVyA/31cf/99XH7/fVx9/31cff99XH3/fVx9/3xcff97W33/elp9/3pafv96Wn7/elp+/3pafv96Wn7/elp+/3paf/96Wn//ell//3pZf/96WX//elmA/3pZgf96WIH/eleC/3pXgv96V4H/elaB/3pWgf96VYL/elWD/3pVhP96VIX/elSG/3pUh/96U4j/elOJ/3pTif96U4n/elOI/3tTiP98U4j/e1OI/3tTh/97U4f/fFOH/3xTh/98Uof/e1KG/3pRhv96UYb/elGF/3pRhf96UIX/eVCF/3hPhP94T4P/eU+E/3hPhP95T4T/ek+E/3pPhP97ToT/e06F/3tOhf97TYX/ekyF/3pMhf95TIX/eUyF/3hMhf94TIT/eEuD/3hLgv94S4L/eEqC/3hKgv94SoL/eEqC/3hKgv93SoL/dkqC/3ZKgv93SoP/d0qD/3dKg/93SoP/d0qD/3ZKg/92SoP/d0mD/3dIgv93R4L/d0aC/3dFgv93RYL/eEWC/3hFgv94RYH/eEWB/3hFgf94RYH/eEWB/3hFgv94RIL/eESC/3hEgv94RIL/eUSC/3lEgv95RIP/eUSD/3lFg/95RYP/ekWE/3pFhP96RoT/eUeE/3lHhf94RoX/d0WG/3ZEhv91Q4b/dEKG/3VBhv91QIb/dT+G/3U/hv91P4f/dT+H/3Y/iP93P4j/dz+I/3c/iP93P4j/dz+I/3c/iP93P4n/dz+J/3c/if94P4n/eD+J/3g+iv94Por/eD6K/3g+iv94PYr/eD2L/3g9i/94PIz/eDyM/3g8jf94PI3/eDyN/3g8jf94O43/eDuN/3c7jf93O4z/dzuM/3c7jP93O4v/dzuL/3c7i/92Oor/djqK/3Y6iv92Oor/dTqJ/3Y6if93Oon/eDqJ/3k6iP96Ooj/ezqI/3s5iP96OYj/eTmI/3g5iP93OYj/djmI/3U5iP90OIj/cziH/3M4h/9zOIf/cziG/3M4hv9zOIX/cziE/3M3g/9zN4L/czeC/3M2g/90NoT/dTaF/3Y2hv+ANof/gjaH/4I2h/+DNof/gzaG/4Y2hv+HNoX/jDaF/481hf+PNYX/lzaF/5c2hv+TNob/kzaG/5M2hv+INYb/iDWG/4M1hf+CNYT/gjWE/4E1hP+BNYP/gjWD/4I0g/+CNIP/gjSD/4M0g/+ENIP/hTSD/4Yzgv+HM4L/hzOC/4czgv+GMoL/hTKC/4Qygv+DMoL/gjKC/4Iygv+BMoL/gTKC/4Eygv+BMoL/gDKB/4Aygf9/MoH/fjKB/30ygf98MoH/ezKC/3oygv95MoL/eDKC/3cygv92MYP/dTGD/3Qxg/9zMYT/cjGE/3EwhP9wMIT/bzCF/24whf9tMIX/bDCF/2swhv9qMIb/aTCG/2kwhv9qMIb/azCG/2swhv9qMIb/aTCG/2kwhv9pMIb/ajCH/2owh/9qMIj/aTCI/2kwiP9pMIj/aTGI/2kyif9oM4n/aDSJ/2g1if9oNon/aDeJ/2c4if9nOIr/ZzmK/2c5iv9nOYn/ZzmJ/2c5if9nOYj/ZzmI/2c5iP9nOYj/ZjmI/2Y5iP9mOYj/ZjmI/2Y5if9mOYn/ZjmK/2c5i/9pOov/bzqL/3A6i/9xOov/dTqL/3U6i/9xO4r/cDuK/2s7iv9oO4r/ZzuL/2c7i/9mOoz/ZjqM/2Y7jP9mPI3/ZDyN/2Q8jf9kO43/ZDuN/2Q7jf9kO43/ZDuO/2U8jv9lPI//ZTyP/2U8j/9lPJD/ZTyQ/2U8kf9mPJH/ZjyR/2Y8kf9mPJD/ZjyP/2Y9jv9mPY7/ZT6O/2U+jf9lPo3/ZT6N/2U+jf9lPo3/ZT+N/2Y/jf9nP43/Zz+M/2c/jP9nP4z/Zz+M/2c/jP9nP43/Zj+N/2Y/jf9mP43/Zj+O/2Y/jv9mP47/ZkCN/2ZAjf9mQI3/ZkCN/2ZAjf9lQI3/ZUCN/2VAjf9lP47/ZT+O/2VAj/9lQI//ZECP/2RAkP9kQJD/ZEGR/2RBkf9kQZL/ZEGS/2RBkv9kQZL/ZEGS/2RBkv9kQpL/ZEKS/2RCkv9kQ5L/ZESS/2REk/9kRJP/ZEWT/2RFlP9kRZT/ZEWV/2RFlf9lRZb/ZUWX/2VFl/9lRZf/ZUWX/2VGl/9lR5f/ZUeX/2VHl/9lRpf/ZkaX/2ZGlv9mRpb/ZkaV/2ZGlf9mRpT/ZkWU/2ZFk/9mRZP/ZkWT/2ZFk/9nRZP/Z0WT/2ZFk/9mRZL/ZkWS/2ZFkv9lRZP/ZUWU/2VFlf9lRZX/ZEWW/2RFlv9kRZb/ZUWV/2RFlf9kRZX/ZEWU/2NFlP9iRZT/YUWU/2BFlP9fRZT/XkWT/11Fkv9cRZL/W0WR/1tFkf9aRZH/WkSR/1pEkf9aRJH/WkWR/1pFkf9aRZH/WkWS/1pFkv9aRZL/WkaS/1lGkv9ZRpL/WUaS/1hHkv9YR5L/WEiS/1hIkf9YSJH/WEiQ/1dIj/9XSI//V0iP/1dIj/9XSI//V0mO/1dJjv9XSY7/V0mO/1hKjv9YSo7/WEqN/1hJjf9YSI3/WEeN/1hHjf9ZR43/WUeO/1lIj/9ZR5D/WUaR/1lFkv9ZRJL/WUOS/1pEkv9aRJL/WkST/1pEk/9aRZP/WkWU/1pFlP9aRZT/WkSU/1pDlP9aRJT/WkSV/1pElv9bRJb/W0SW/1tEl/9bRZf/W0WX/1tFl/9bRZj/W0WY/1tFmP9bRZj/W0WX/1tFlv9cRpX/XUaV/11Glv9dRpf/XUeY/11Hmf9cR5r/XEib/1xJnP9bSp3/W0ud/1tMnf9bTZz/XE6c/1xPnP9cUJv/XVGb/15Smv9eU5r/XVSZ/1xVmf9cVpn/XFeY/1xYmP9cWJf/XFiX/1tYl/9bWJf/W1iX/1tYl/9bWJf/W1iX/1tYlv9bWJb/W1iW/1pYlf9aWJX/W1iU/1tYk/9cWJP/XViT/15Yk/9fWJP/YFiT/2BYlP9gWJT/YFiU/2FYlP9iWJT/YliT/2JYk/9iWJL/YliR/2JZkf9iWZD/YVmQ/2FZkP9hWZD/YVqQ/2FakP9hWpD/YVqP/2Faj/9hWo//YVqP/2Fajv9hWo7/YVqN/2Fajf9hW43/YVuN/2FbjP9hXIz/YVyM/2FcjP9gXIz/X1yL/2Bci/9hW4z/YlqM/2JbjP9iXIz/Yl2M/2FdjP9hXYv/Yl2L/2Ndiv9kXYr/ZF2K/2Rdiv9jXon/Y16J/2Reif9lXYn/Zl2K/2Zdiv9lXYr/Z1yL/2hci/9pXIv/aVyL/2lci/9pXIz/aVyM/2lcjP9pW4z/aVuM/2lbi/9pW4v/aVuK/2lbiv9pW4n/aluJ/2pciP9qXIj/aluI/2pbiP9qW4j/alqI/2paif9rWon/a1qJ/2xaif9sWon/bFqJ/21aif9tWoj/bVqI/21aiP9uWof/bluH/25bh/9vW4f/b1uH/29bh/9vW4b/b1uG/25chv9uXIX/blyF/25chf9uXYX/bl2F/25dhf9uXYX/bl2F/25dhf9uXYX/bl2F/25dhf9uXoX/b16G/29ehv9vXob/b16G/29eh/9wXof/cF2H/3Bchv9wW4b/cFqG/3FZhf9yWIX/c1eE/3NWg/9zVYL/c1WD/3NUhP9zVIT/c1SE/3NUhP90VIT/dVSD/3VUgv91VIL/dlSC/3ZUgv92VYH/dlWA/3ZVgP92VYH/dlaB/3ZXgf91WID/dVmA/3VZf/91WX//dVp//3Raf/90W3//dFt//3Rbfv90W37/dFt9/3Rbff90W33/dFt9/3Rbff9zW33/c1t9/3NbfP9zWnv/c1p6/3Jaev9yWnr/clp6/3Naev90Wnr/dFp6/3Raev90Wnr/dFp6/3Raev90W3r/dFt6/3Nbev9yW3v/clx7/3Jce/9yXHv/clx7/3Jde/9yXXv/c157/3Nee/9zXnv/c156/3Neev90Xnr/dF95/3Nfef9zX3n/dF95/3Rfef90X3n/dV95/3Vfef91X3n/dV95/3Vfef91X3n/dV95/3Vfef91X3r/dV96/3Rgev90YHr/dGB6/3Rgev90YHr/dGF6/3Rhev90YXr/c2J6/3Niev9zY3n/c2N4/3Njd/9zY3b/c2N2/3Njdv9yY3f/cmN4/3JjeP9yY3f/cWR3/3Fkd/9xZHf/cWV3/3Fld/9xZnf/cmZ2/3Jmdv9yZnf/c2Z3/3Nmd/9zZnf/c2Z3/3Nmd/9zZnf/c2Z2/3Nmdv9zZ3b/dGd2/3Rndv90aHf/dGh3/3Rod/90aHf/dGl3/3Npd/9zaXf/c2l3/3NpeP9yanj/cmp5/3Jqev9xa3r/cWt6/3Brev9wa3v/b2p8/25qff9uan7/bWl+/21pf/9uaX//b2l//29pf/9vaX//b2l//29pf/9vaX//b2h//29of/9uaH7/bmd9/25nff9uZ33/bmd9/25nff9uZ33/bmd9/21nff9tZ33/bWd9/21nff9tZ33/bWh9/21off9taH3/bWh9/21off9uaH3/bml+/25pf/9uaYD/bmqB/21qgv9taoP/bWqE/21qhf9taob/bWqH/21piP9taYn/bWmK/21pi/9saYz/bGmM/2xpjP9saYz/bGmM/2xpjP9saYv/bGmL/2xpiv9saYr/bGmJ/21pif9taon/bWqJ/21qif9taoj/bmqI/25qiP9uaoj/bmmI/25piP9uaYj/bmmH/25ph/9vaYf/b2mG/29phv9vaYb/cGmG/3Bph/9waIf/cWiH/3Foh/9xaIf/cmeH/3Jnh/9zZ4f/c2eG/3Nnhf9zZ4T/c2eD/3Nngv9zZ4H/dGaA/3Rmf/90Zn7/dGd9/3RofP90aHv/dGl7/3Npev9zaXn/cml4/3JpeP9yaXf/cml2/3Npdf9zaXX/cml1/3Fpdf9yanX/cmt2/3Fsd/9wbHf/b213/3Btd/9xbnf/cm53/3Jud/9ybnf/cm53/3Jud/9xbnf/cW53/3Jud/9ybnf/cm54/3JueP9ybnj/cm54/3JteP9ybXj/cmx4/3JreP9yanj/cml4/3NpeP9zaXj/c2l5/3Npef9zaXn/c2p5/3NqeP9zanf/cmp3/3Jqdv9ya3X/cmx1/3FtdP9xbXT/cW10/3FtdP9xbXT/cG10/3BudP9wbnT/b250/29udP9vbnT/b250/29udP9wb3T/cG90/3BwdP9wcHP/b3Bz/29wc/9wcXP/cHFz/3Bxc/9wcXP/cHJz/3Byc/9xcnP/cXJz/3Fyc/9xc3T/cnN0/3NzdP90c3X/dXN1/3Vzdv91c3b/dHR2/3R0dv90dHb/dHR2/3N0df9zdHX/c3R1/3N0df9zdHX/c3V1/3N1df90dnX/dHZ1/3R2df91d3X/dXd1/3Z3df92d3b/dnh3/3d4eP93eHj/d3h5/3h5ev94eXv/eHl8/3h5ff94eX7/eHl//3h5gP94eYH/eHmC/3h5g/94eYP/eHmD/3h4g/94eIP/eHiC/3h4gv94eYL/eHmC/3h5gf95eoH/eXuA/3l7f/95e3//ent//3p8f/97fH//e31//3x9fv99fX7/fX5+/31+fv99fn//fX5//31+f/99f3//fn9//35/gP9+gID/f4CA/3+Af/9/gH//gIB//4CAf/+AgH//gIF//4CBf/+AgX//gIF//4CBf/+AgX//f4B//3+Af/9+gH//fn9//31/f/99foD/fX6A/31+gP99foD/fH2A/3t9gP97fYD/fH2A/3x9f/97fX//e31//3t9fv96fH7/enx+/3p8fv95e37/eXt9/3l7ff95e33/eXt8/3l7fP96e3z/ent8/3p7ff96fH3/e3x9/3t8fP97fHz/e3x8/3t7fP96e3z/ent9/3p6ff95en3/eHp9/3h5ff94eXz/d3h7/3d4ev93eHn/d3h4/3d4d/92eHf/dnd3/3V3d/91d3f/dXd2/3V3dv91d3f/dXZ3/3Z2d/92dnj/dnZ4/3Z1eP92dHj/d3R4/3d0eP93dHj/d3V5/3d1ef93dXn/d3V5/3d1ef93dXn/d3V6/3d1ev93dXv/eHZ8/3h2fP94dnz/eHd8/3h3fP94d3z/eHh8/3h4fP94eHz/eHl8/3h5fP94eX3/eXp9/3l6fv95en7/ent+/3p7fv97fH//e3x//3t8f/98fYD/fH2A/3x9gP98fYD/fH2B/3x9gf98fYH/fH2B/3x9gP98fYD/fH6A/3x+f/98fn//fX5//31+f/99f3//fn9//39/f/+Af3//gH9//4B/f/+Af3//gH9//4B/f/+Af3//gH9//3+Af/9/gH//f4F//3+Bf/+Agn//gIKA/4CCgP+AgoD/gIKA/4CCgP+AgoD/f4GA/36Bgf99gYL/fYGD/32AhP99gIX/fYCG/32Ah/9+gIf/foCH/36AiP99gIj/fX+I/31/iP99f4j/fX+J/31+iv99for/fX6K/31+iv98fYv/fH2L/3x9jP98fY3/fH2O/3x8j/98fJD/fHyR/3x9kv98fZP/e32T/3p9k/96fZL/en2R/3p9kP96fY//e36O/3t+j/97f5D/e3+R/3p/kv96gJP/eoCU/3qBlf96gZb/eYGX/3mCmP95gpn/eYKa/3mCm/95gpz/eYKd/3mCnv96gp//eoKg/3qCof97gqL/e4Gi/3uBov97gKH/en+g/3l/n/94f57/d4Cd/3aAnP91gZv/dYGa/3WBmf91gJj/dYCZ/3R/mv90f5v/dH+c/3N/nP9zgJz/c4Gc/3OBm/9zgpr/c4OZ/3SEmP90hJf/c4OW/3KDlf9yg5T/coOi/3KEo/9yhKX/cYSl/3GFpv9xhqb/coep/3KIr/9yibT/coq1/3OLtf90i7X/dYu0/3aMs/93jbP/eI6t/3mSqv96k6X/epal/3qXo/96nKL/eqOb/3qmmv96qpf/erOS/3q0kv96xpL/esuS/3rLkv96y5L/esWS/3rEkv96upL/erGX/3qsnf96pp7/eqCf/3qen/96mqD/epil/3qYpv97k6j/fJCp/32Qqf99kKb/fZGm/32Sof98kp//e5Kf/3qSnv96kp7/epKd/3qSnP96kpz/epKc/3qSnf96kp7/epKf/3qSoP96kqH/epKi/3qTov96lKL/epSj/3qUo/96laP/epWk/3qVpf96laf/epaq/3qWrP96lqz/epeq/3qXqv96mKb/epik/3qYpP96maP/epmj/3qao/96m6P/epui/3qbov96m6H/epuh/3qcoP96nKH/epyi/3qco/96nKT/epul/3qbpf96m6b/epum/3qbpf96m6b/epun/3qaqP96mqn/epqq/3qaq/96mqz/epqt/3qarf96mq7/epqv/3qZr/96ma//epmv/3qZr/96mbD/epqw/3qasP96m7H/epux/3qbsf96m7H/e5ux/3ubsf97m7L/e5yy/3qcsv96nLL/epyz/3qdtP96nbn/ep69/3qevf97nr//fJ7A/32fwP9+n7z/f6C7/4CgtP+AobP/gKGz/4Chsv+BorL/gaKy/4Gisv+BorL/gaOy/4Gjsv+BpLH/gaSx/4Gksf+BpLH/gKSx/4CksP+ApLD/f6Sv/3+kr/9/o67/f6Ou/36jrv9+o6//fqOw/36jsf99orL/faKy/32isf99orD/faKv/32irv99oq7/faKv/32isP99orH/fqKy/3+js/+Ao7T/gaO1/4Kjtv+Dorf/hKK4/4Siuf+Eorr/g6K6/4Kiuv+Borr/gKO7/3+jvP9+o8D/faPA/32jv/99pL//fKXB/3ylxf98psv/fKbL/3ynzv97p8//e6fP/3unzv97p8v/e6fE/3unwf97qL7/e6i7/3uouf97qbn/e6m5/3uquf97qrn/e6q8/3qrvP96q7v/equ6/3qruf96rLj/eqy3/3qstv96rLX/eqy0/3qss/96rLL/eq2x/3qusP97rq//e66u/3uurf98rqz/fK6r/3yuqv99raT/fa2k/32tpP99ra7/fa2w/32tsP99rbL/fay2/36suf9+rLr/fqy9/36sv/9/rL//f6y7/3+ru/9/q7f/f6uy/3+rsf+Aq6//gaql/4Kqpf+CqqX/gqml/4Kppf+Dqaf/g6mo/4Spqf+Eqar/hamq/4Wpqv+Fqar/hqmq/4apqf+Hqqj/h6un/4erpv+Hq6X/';
const SKYLINE_LO_B64 = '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';

const TAU = Math.PI * 2;
const CITY_CX = 0.0;
const CITY_CZ = -290.0;
const R_PANO = 2320.0;
const PANO_SCALE = R_PANO / 900.0; // Exact angular elevation parity with Classic NJ (2.5778x)
const PANO_H = 448.0 * PANO_SCALE; // ~1154.8m tall cylinder

const REALM_PROFILES = {
  pearl: {
    id: 'pearl',
    label: 'Celestial Pearl',
    swatch: 'linear-gradient(135deg,#4b7dd8,#f7e4bc)',
    isNight: false,
    zenC: [0.16, 0.34, 0.72],
    midC: [0.76, 0.84, 0.94],
    horC: [0.97, 0.89, 0.72],
    aurA: [0.02, 1.12, 0.88],
    aurB: [0.58, 0.36, 1.18],
    aurAmp: 1.05,
    aurMode: 0.35,
    starAmp: 1.05,
    planetAlpha: 0.88,
    cloudLit: [1.04, 1.01, 0.94],
    cloudShade: [0.74, 0.78, 0.88],
    sunGlow: [1.0, 0.93, 0.78],
    seaHor: [0.98, 0.89, 0.72],
    seaZen: [0.22, 0.56, 0.88],
    seaAur: [0.06, 0.34, 0.36],
    panoTint: [1.02, 1.01, 1.0],
    nightMix: 0.0,
    sunColor: 0xfff7e6,
    sunIntensity: 1.50,
    rimColor: 0xdcecff,
    rimIntensity: 0.34,
    hemiSky: 0xfffaf0,
    hemiGround: 0x8a8492,
    hemiIntensity: 0.82,
    fogColor: 0xe6dcc8,
    fogDensity: 0.00014,
  },
  sapphire: {
    id: 'sapphire',
    label: 'Sapphire Aurora',
    swatch: 'linear-gradient(135deg,#06b6d4,#3b82f6)',
    isNight: false,
    zenC: [0.06, 0.22, 0.64],
    midC: [0.48, 0.76, 0.94],
    horC: [0.92, 0.92, 0.84],
    aurA: [0.02, 1.32, 1.24],
    aurB: [0.28, 0.62, 1.42],
    aurAmp: 1.65,
    aurMode: 1.0,
    starAmp: 1.32,
    planetAlpha: 0.95,
    cloudLit: [0.98, 1.02, 1.06],
    cloudShade: [0.58, 0.70, 0.88],
    sunGlow: [0.92, 0.96, 1.04],
    seaHor: [0.88, 0.92, 0.88],
    seaZen: [0.12, 0.52, 0.96],
    seaAur: [0.05, 0.36, 0.42],
    panoTint: [0.94, 0.99, 1.06],
    nightMix: 0.08,
    sunColor: 0xf2f4ff,
    sunIntensity: 1.44,
    rimColor: 0xb8dcff,
    rimIntensity: 0.38,
    hemiSky: 0xdceeff,
    hemiGround: 0x52607e,
    hemiIntensity: 0.74,
    fogColor: 0xcad9eb,
    fogDensity: 0.00015,
  },
  golden: {
    id: 'golden',
    label: 'Golden Sovereign',
    swatch: 'linear-gradient(135deg,#f59e0b,#fde68a)',
    isNight: false,
    zenC: [0.22, 0.38, 0.68],
    midC: [0.88, 0.78, 0.64],
    horC: [0.98, 0.84, 0.54],
    aurA: [1.22, 0.92, 0.28],
    aurB: [1.06, 0.72, 0.44],
    aurAmp: 1.35,
    aurMode: 0.8,
    starAmp: 0.92,
    planetAlpha: 0.90,
    cloudLit: [1.04, 0.95, 0.72],
    cloudShade: [0.68, 0.58, 0.72],
    sunGlow: [1.0, 0.90, 0.62],
    seaHor: [0.98, 0.84, 0.56],
    seaZen: [0.32, 0.54, 0.78],
    seaAur: [0.32, 0.24, 0.06],
    panoTint: [1.05, 0.98, 0.90],
    nightMix: 0.0,
    sunColor: 0xffeec4,
    sunIntensity: 1.54,
    rimColor: 0xe6daf8,
    rimIntensity: 0.40,
    hemiSky: 0xfff6e4,
    hemiGround: 0x9e92a8,
    hemiIntensity: 0.88,
    fogColor: 0xedd5a8,
    fogDensity: 0.00016,
  },
  rose: {
    id: 'rose',
    label: 'Rose Alabaster Dawn',
    swatch: 'linear-gradient(135deg,#f0abbe,#f6dfb8)',
    isNight: false,
    zenC: [0.22, 0.26, 0.56],
    midC: [0.76, 0.64, 0.76],
    horC: [0.97, 0.83, 0.74],
    aurA: [0.96, 0.64, 0.80],
    aurB: [0.58, 0.78, 1.12],
    aurAmp: 1.25,
    aurMode: 0.75,
    starAmp: 1.05,
    planetAlpha: 0.88,
    cloudLit: [1.02, 0.93, 0.88],
    cloudShade: [0.72, 0.58, 0.72],
    sunGlow: [1.0, 0.90, 0.82],
    seaHor: [0.96, 0.84, 0.76],
    seaZen: [0.30, 0.48, 0.76],
    seaAur: [0.24, 0.16, 0.22],
    panoTint: [1.03, 0.96, 0.96],
    nightMix: 0.04,
    sunColor: 0xffe6d0,
    sunIntensity: 1.48,
    rimColor: 0xf4d2ca,
    rimIntensity: 0.34,
    hemiSky: 0xfff0e8,
    hemiGround: 0x765e6d,
    hemiIntensity: 0.76,
    fogColor: 0xebd7ce,
    fogDensity: 0.00015,
  },
  amethyst: {
    id: 'amethyst',
    label: 'Amethyst Crown',
    swatch: 'linear-gradient(135deg,#7d5cb8,#e6d4ff)',
    isNight: false,
    zenC: [0.16, 0.14, 0.44],
    midC: [0.56, 0.48, 0.78],
    horC: [0.94, 0.85, 0.76],
    aurA: [0.64, 0.44, 1.28],
    aurB: [0.16, 1.02, 1.12],
    aurAmp: 1.45,
    aurMode: 0.9,
    starAmp: 1.25,
    planetAlpha: 0.94,
    cloudLit: [0.99, 0.94, 0.96],
    cloudShade: [0.60, 0.52, 0.78],
    sunGlow: [0.98, 0.91, 0.84],
    seaHor: [0.92, 0.85, 0.78],
    seaZen: [0.24, 0.40, 0.74],
    seaAur: [0.20, 0.16, 0.34],
    panoTint: [0.98, 0.95, 1.04],
    nightMix: 0.12,
    sunColor: 0xfff0de,
    sunIntensity: 1.46,
    rimColor: 0xd8c6ff,
    rimIntensity: 0.36,
    hemiSky: 0xf4ecff,
    hemiGround: 0x5d4c78,
    hemiIntensity: 0.74,
    fogColor: 0xded2e6,
    fogDensity: 0.00015,
  },
  noon: {
    id: 'noon',
    label: 'Starlit Radiant Noon',
    swatch: 'linear-gradient(135deg,#1d4ed8,#fef08a)',
    isNight: false,
    zenC: [0.12, 0.34, 0.74],
    midC: [0.56, 0.78, 0.94],
    horC: [0.95, 0.93, 0.86],
    aurA: [0.06, 1.12, 1.02],
    aurB: [0.46, 0.68, 1.28],
    aurAmp: 1.15,
    aurMode: 0.6,
    starAmp: 1.20,
    planetAlpha: 0.84,
    cloudLit: [1.02, 1.02, 1.00],
    cloudShade: [0.68, 0.78, 0.90],
    sunGlow: [1.0, 0.97, 0.88],
    seaHor: [0.93, 0.94, 0.90],
    seaZen: [0.16, 0.56, 0.88],
    seaAur: [0.06, 0.28, 0.34],
    panoTint: [1.0, 1.02, 1.02],
    nightMix: 0.0,
    sunColor: 0xfffaf0,
    sunIntensity: 1.54,
    rimColor: 0xd8ecff,
    rimIntensity: 0.34,
    hemiSky: 0xf4f9ff,
    hemiGround: 0x6c7888,
    hemiIntensity: 0.80,
    fogColor: 0xe2eaf2,
    fogDensity: 0.00013,
  },
  night: {
    id: 'night',
    label: 'Starlit Night Sanctuary',
    swatch: 'linear-gradient(135deg,#0b1938,#22d3ee)',
    isNight: true,
    zenC: [0.018, 0.042, 0.135],
    midC: [0.048, 0.105, 0.265],
    horC: [0.145, 0.215, 0.365],
    aurA: [0.04, 1.38, 1.06],
    aurB: [0.42, 0.38, 1.38],
    aurAmp: 1.85,
    aurMode: 1.0,
    starAmp: 2.35,
    planetAlpha: 1.0,
    cloudLit: [0.44, 0.56, 0.78],
    cloudShade: [0.12, 0.17, 0.32],
    sunGlow: [0.76, 0.86, 1.0],
    seaHor: [0.14, 0.24, 0.40],
    seaZen: [0.02, 0.08, 0.22],
    seaAur: [0.04, 0.42, 0.38],
    panoTint: [0.44, 0.56, 0.82],
    nightMix: 1.0,
    sunColor: 0xc8deff,
    sunIntensity: 0.92,
    rimColor: 0x76b4ff,
    rimIntensity: 0.48,
    hemiSky: 0x7fa4e0,
    hemiGround: 0x3b3546,
    hemiIntensity: 0.62,
    fogColor: 0x162442,
    fogDensity: 0.00014,
  },
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function decodeCrestTexture(b64, w = 2172) {
  const s = atob(b64);
  const px = new Uint8Array(w * 4);
  const n = Math.min(px.length, s.length);
  for (let i = 0; i < n; i++) px[i] = s.charCodeAt(i);
  const t = new THREE.DataTexture(px, w, 1, THREE.RGBAFormat);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

function buildNoiseTexture() {
  const rand = mulberry32(110219);
  const pixels = new Uint8Array(256 * 256 * 4);
  for (let i = 0; i < pixels.length; i++) pixels[i] = Math.floor(rand() * 256);
  const tex = new THREE.DataTexture(pixels, 256, 256, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

// 2048x2048 (1024x1024 mobileSafe) stereographic starfield, 2 inclined spiral galaxies,
// and 9 glowing constellation chains with 4-point diffraction star bursts.
function buildCelestialAtlas(isMobileSafe) {
  const size = isMobileSafe ? 1024 : 2048;
  const sc = size / 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext('2d');
  const random = mulberry32(151530);

  function light(x, y, r, color) {
    const sx = x * sc, sy = y * sc, sr = Math.max(0.8, r * sc);
    const grad = g.createRadialGradient(sx, sy, 0, sx, sy, sr);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(19,40,90,0)');
    g.fillStyle = grad;
    g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  }

  g.fillStyle = '#000';
  g.fillRect(0, 0, size, size);
  g.globalCompositeOperation = 'lighter';

  // 2,900 crisp distant stars
  const starN = isMobileSafe ? 1500 : 2900;
  for (let i = 0; i < starN; i++) {
    const x = 2048 * random();
    const y = 2048 * random();
    const r = 1.0 + Math.pow(random(), 7) * 3.2;
    light(x, y, r, 'rgba(206,237,255,0.88)');
  }

  // 2 inclined luminous spiral galaxies
  const galStars = isMobileSafe ? 1600 : 3800;
  for (const [gx, gy, rot, scale] of [[1084, 733, -0.52, 1.0], [580, 1210, 0.72, 0.56]]) {
    g.save();
    g.translate(gx * sc, gy * sc);
    g.rotate(rot);
    g.scale(scale, scale * 0.39);
    const coreGrad = g.createRadialGradient(0, 0, 0, 0, 0, 195 * sc);
    coreGrad.addColorStop(0, 'rgba(130,160,248,0.62)');
    coreGrad.addColorStop(1, 'rgba(19,40,90,0)');
    g.fillStyle = coreGrad;
    g.fillRect(-195 * sc, -195 * sc, 390 * sc, 390 * sc);

    for (let i = 0; i < galStars; i++) {
      const r = 18 + random() * 196;
      const a = r * 0.026 + (i % 2) * Math.PI + random() * 0.88;
      const px = (r * Math.cos(a) + (random() - 0.5) * 30) * sc;
      const py = (r * Math.sin(a) + (random() - 0.5) * 38) * sc;
      const rad = (3 + 9 * random()) * sc;
      const g1 = g.createRadialGradient(px, py, 0, px, py, rad);
      g1.addColorStop(0, 'rgba(135,186,255,0.14)');
      g1.addColorStop(1, 'rgba(19,40,90,0)');
      g.fillStyle = g1;
      g.fillRect(px - rad, py - rad, rad * 2, rad * 2);
      if (i % 9 === 0) {
        const sr = 2.8 * sc;
        const g2 = g.createRadialGradient(px, py, 0, px, py, sr);
        g2.addColorStop(0, 'rgba(255,252,202,0.82)');
        g2.addColorStop(1, 'rgba(19,40,90,0)');
        g.fillStyle = g2;
        g.fillRect(px - sr, py - sr, sr * 2, sr * 2);
      }
    }
    for (const [rad, col] of [[78, '#ffd798'], [41, '#fff9de']]) {
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad * sc);
      gr.addColorStop(0, col);
      gr.addColorStop(1, 'rgba(19,40,90,0)');
      g.fillStyle = gr;
      g.fillRect(-rad * sc, -rad * sc, rad * 2 * sc, rad * 2 * sc);
    }
    g.restore();
  }

  // 9 glowing constellation chains with 4-point star bursts
  for (let k = 0; k < 9; k++) {
    const a = (k * TAU) / 9;
    const r = 380 + random() * 240;
    let x = 1024 + r * Math.cos(a) - 70;
    let y = 1024 + r * Math.sin(a);
    for (let i = 0; i < 6; i++) {
      const ox = x, oy = y;
      x += 27 + random() * 39;
      y += (random() - 0.5) * 110;
      if (i > 0) {
        g.beginPath();
        g.moveTo(ox * sc, oy * sc);
        g.lineTo(x * sc, y * sc);
        g.strokeStyle = 'rgba(212,236,255,0.34)';
        g.lineWidth = Math.max(1.0, 1.8 * sc);
        g.stroke();
      }
      light(x, y, 14, 'rgba(255,226,158,0.48)');
      light(x, y, 5.2, '#ffffff');
      if (i === 2 || i === 4) {
        g.fillStyle = 'rgba(255,252,216,0.78)';
        g.fillRect((x - 1.1) * sc, (y - 10) * sc, 2.2 * sc, 20 * sc);
        g.fillRect((x - 8) * sc, (y - 1.1) * sc, 16 * sc, 2.2 * sc);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function mergeGeosWithAttr(geos, extraAttrName = null) {
  let totalV = 0, totalI = 0;
  for (const g of geos) {
    totalV += g.attributes.position.count;
    totalI += g.index ? g.index.count : g.attributes.position.count;
  }
  const pos = new Float32Array(totalV * 3);
  const uv = new Float32Array(totalV * 2);
  const extra = extraAttrName ? new Float32Array(totalV * 2) : null;
  const idx = new Uint32Array(totalI);
  let vo = 0, io = 0;
  for (const g of geos) {
    const p = g.attributes.position;
    const u = g.attributes.uv;
    pos.set(p.array, vo * 3);
    if (u) uv.set(u.array, vo * 2);
    if (extra && g.attributes[extraAttrName]) extra.set(g.attributes[extraAttrName].array, vo * 2);
    if (g.index) {
      const src = g.index.array;
      for (let i = 0; i < src.length; i++) idx[io + i] = src[i] + vo;
      io += src.length;
    } else {
      for (let i = 0; i < p.count; i++) idx[io + i] = i + vo;
      io += p.count;
    }
    vo += p.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (extra) out.setAttribute(extraAttrName, new THREE.BufferAttribute(extra, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

// ============================================================================
// OUTER PERIMETER ARCHED BRIDGE RING (1 MERGED DRAW)
// Graceful white-marble & burnished-gold arched viaduct ring linking all 12
// Sister Cities cleanly around the far shoreline, with 12 domed harbor pavilions.
// ============================================================================
function buildPerimeterBridgeRingMesh(seaY, isMobileSafe) {
  const buf = { pos: [], nrm: [], col: [], idx: [], vo: 0 };
  const srgbToLin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const hexLin = (hex) => [
    srgbToLin(((hex >> 16) & 255) / 255),
    srgbToLin(((hex >> 8) & 255) / 255),
    srgbToLin((hex & 255) / 255),
  ];

  const COL_MARBLE = hexLin(0xf9f4ea);
  const COL_MARBLE_SHADE = hexLin(0xe8dfd0);
  const COL_GOLD = hexLin(0xe8c258);
  const COL_GOLD_BRIGHT = hexLin(0xf8da76);

  function addQuad(p0, p1, p2, p3, rgb, outDir = null) {
    let q0 = p0, q1 = p1, q2 = p2, q3 = p3;
    const ux = q1[0] - q0[0], uy = q1[1] - q0[1], uz = q1[2] - q0[2];
    const vx = q2[0] - q0[0], vy = q2[1] - q0[1], vz = q2[2] - q0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-6) return;
    if (outDir && (nx * outDir[0] + ny * outDir[1] + nz * outDir[2]) < 0) {
      const t = q1; q1 = q3; q3 = t;
      nx = -nx; ny = -ny; nz = -nz;
    }
    nx /= nl; ny /= nl; nz /= nl;
    const base = buf.vo;
    buf.pos.push(...q0, ...q1, ...q2, ...q3);
    buf.nrm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
    buf.col.push(...rgb, ...rgb, ...rgb, ...rgb);
    buf.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    buf.vo += 4;
  }

  function addTri(p0, p1, p2, rgb, outDir = null) {
    let q0 = p0, q1 = p1, q2 = p2;
    const ux = q1[0] - q0[0], uy = q1[1] - q0[1], uz = q1[2] - q0[2];
    const vx = q2[0] - q0[0], vy = q2[1] - q0[1], vz = q2[2] - q0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-6) return;
    if (outDir && (nx * outDir[0] + ny * outDir[1] + nz * outDir[2]) < 0) {
      const t = q1; q1 = q2; q2 = t;
      nx = -nx; ny = -ny; nz = -nz;
    }
    nx /= nl; ny /= nl; nz /= nl;
    const base = buf.vo;
    buf.pos.push(...q0, ...q1, ...q2);
    buf.nrm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    buf.col.push(...rgb, ...rgb, ...rgb);
    buf.idx.push(base, base + 1, base + 2);
    buf.vo += 3;
  }

  function addBoxAt(cx, cz, ux, uz, vx, vz, y0, y1, hu, hv, rgb) {
    const p = (su, sv, y) => [cx + ux * su * hu + vx * sv * hv, y, cz + uz * su * hu + vz * sv * hv];
    addQuad(p(-1, -1, y1), p(1, -1, y1), p(1, 1, y1), p(-1, 1, y1), rgb, [0, 1, 0]);
    addQuad(p(-1, -1, y0), p(-1, 1, y0), p(1, 1, y0), p(1, -1, y0), rgb, [0, -1, 0]);
    addQuad(p(-1, -1, y0), p(1, -1, y0), p(1, -1, y1), p(-1, -1, y1), rgb, [-vx, 0, -vz]);
    addQuad(p(1, 1, y0), p(-1, 1, y0), p(-1, 1, y1), p(1, 1, y1), rgb, [vx, 0, vz]);
    addQuad(p(-1, 1, y0), p(-1, -1, y0), p(-1, -1, y1), p(-1, 1, y1), rgb, [-ux, 0, -uz]);
    addQuad(p(1, -1, y0), p(1, 1, y0), p(1, 1, y1), p(1, -1, y1), rgb, [ux, 0, uz]);
  }

  function addCylinderAt(cx, cz, y0, y1, rBot, rTop, segs, rgb, capTop = true) {
    const bot = [], top = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * TAU;
      bot.push([cx + Math.cos(a) * rBot, y0, cz + Math.sin(a) * rBot]);
      top.push([cx + Math.cos(a) * rTop, y1, cz + Math.sin(a) * rTop]);
    }
    const topCtr = [cx, y1, cz];
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      const mx = (bot[i][0] + bot[j][0]) * 0.5 - cx;
      const mz = (bot[i][2] + bot[j][2]) * 0.5 - cz;
      addQuad(bot[i], bot[j], top[j], top[i], rgb, [mx, 0.05, mz]);
      if (capTop && rTop > 0.05) addTri(top[i], top[j], topCtr, rgb, [0, 1, 0]);
    }
  }

  function addDomeAt(cx, cz, yBase, radius, height, segs, rgb) {
    const rings = 4;
    const pts = [];
    for (let r = 0; r <= rings; r++) {
      const phi = (r / rings) * (Math.PI * 0.5);
      const rad = Math.cos(phi) * radius;
      const y = yBase + Math.sin(phi) * height;
      const ring = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * TAU;
        ring.push([cx + Math.cos(a) * rad, y, cz + Math.sin(a) * rad]);
      }
      pts.push(ring);
    }
    for (let r = 0; r < rings; r++) {
      for (let i = 0; i < segs; i++) {
        const j = (i + 1) % segs;
        const mx = (pts[r][i][0] + pts[r][j][0]) * 0.5 - cx;
        const mz = (pts[r][i][2] + pts[r][j][2]) * 0.5 - cz;
        if (r === rings - 1) {
          addTri(pts[r][i], pts[r][j], [cx, yBase + height, cz], rgb, [mx, 0.8, mz]);
        } else {
          addQuad(pts[r][i], pts[r][j], pts[r + 1][j], pts[r + 1][i], rgb, [mx, 0.45, mz]);
        }
      }
    }
  }

  const R_RING = 1004.0;
  const DECK_Y = 2.40;
  const PIER_BOT = seaY - 6.0; // Grounded cleanly beneath Sea of Glass
  const HALF_W = 4.6;
  const SPANS = isMobileSafe ? 60 : 84;

  for (let i = 0; i < SPANS; i++) {
    const a0 = (i / SPANS) * TAU;
    const a1 = ((i + 1) / SPANS) * TAU;
    const am = (a0 + a1) * 0.5;
    const x0 = CITY_CX + Math.sin(a0) * R_RING;
    const z0 = CITY_CZ + Math.cos(a0) * R_RING;
    const x1 = CITY_CX + Math.sin(a1) * R_RING;
    const z1 = CITY_CZ + Math.cos(a1) * R_RING;
    const xm = (x0 + x1) * 0.5;
    const zm = (z0 + z1) * 0.5;
    const dx = x1 - x0, dz = z1 - z0;
    const spanLen = Math.hypot(dx, dz);
    const tx = dx / spanLen, tz = dz / spanLen;
    const rx = Math.sin(am), rz = Math.cos(am);

    // Main pearl-marble deck + soffit + subtle arch haunches
    addBoxAt(xm, zm, tx, tz, rx, rz, DECK_Y - 1.5, DECK_Y, spanLen * 0.52, HALF_W, COL_MARBLE);
    // Arch haunch blocks near each pier to create graceful rhythmic arches over the Sea of Glass
    for (const sgn of [-1, 1]) {
      const hx = xm + tx * sgn * (spanLen * 0.34);
      const hz = zm + tz * sgn * (spanLen * 0.34);
      addBoxAt(hx, hz, tx, tz, rx, rz, DECK_Y - 6.8, DECK_Y - 1.4, spanLen * 0.16, HALF_W * 0.88, COL_MARBLE_SHADE);
    }
    // Parapets + burnished gold coping rails
    for (const side of [-1, 1]) {
      const px = xm + rx * side * (HALF_W - 0.35);
      const pz = zm + rz * side * (HALF_W - 0.35);
      addBoxAt(px, pz, tx, tz, rx, rz, DECK_Y, DECK_Y + 1.05, spanLen * 0.52, 0.36, COL_MARBLE);
      addBoxAt(px, pz, tx, tz, rx, rz, DECK_Y + 1.02, DECK_Y + 1.24, spanLen * 0.52, 0.44, COL_GOLD);
    }

    // Grounded marble pier every span with golden water collar
    const r0x = Math.sin(a0), r0z = Math.cos(a0);
    const t0x = Math.cos(a0), t0z = -Math.sin(a0);
    addBoxAt(x0, z0, t0x, t0z, r0x, r0z, PIER_BOT, DECK_Y - 1.4, 2.35, HALF_W + 0.6, COL_MARBLE_SHADE);
    addBoxAt(x0, z0, t0x, t0z, r0x, r0z, seaY - 0.4, seaY + 1.4, 2.75, HALF_W + 1.0, COL_GOLD);
  }

  // 12 Graceful Golden-Domed Harbor Pavilions spaced cleanly around the perimeter bridge ring
  const PAV_N = 12;
  for (let k = 0; k < PAV_N; k++) {
    const a = ((k + 0.5) / PAV_N) * TAU;
    const px = CITY_CX + Math.sin(a) * R_RING;
    const pz = CITY_CZ + Math.cos(a) * R_RING;
    addCylinderAt(px, pz, PIER_BOT, DECK_Y + 0.2, 8.8, 8.2, 8, COL_MARBLE, true);
    addCylinderAt(px, pz, DECK_Y, DECK_Y + 0.45, 8.6, 8.6, 8, COL_GOLD, false);
    // 6 slender corner columns supporting the golden cupola
    for (let c = 0; c < 6; c++) {
      const ca = (c / 6) * TAU;
      addCylinderAt(px + Math.cos(ca) * 6.0, pz + Math.sin(ca) * 6.0, DECK_Y + 0.2, DECK_Y + 11.4, 0.55, 0.48, 6, COL_MARBLE, false);
    }
    addCylinderAt(px, pz, DECK_Y + 11.2, DECK_Y + 13.0, 6.8, 6.8, 8, COL_MARBLE, true);
    addCylinderAt(px, pz, DECK_Y + 12.8, DECK_Y + 13.4, 7.1, 7.1, 8, COL_GOLD_BRIGHT, false);
    addDomeAt(px, pz, DECK_Y + 13.3, 6.1, 7.8, 8, COL_GOLD_BRIGHT);
    addCylinderAt(px, pz, DECK_Y + 20.8, DECK_Y + 26.8, 0.38, 0.06, 6, COL_GOLD_BRIGHT, false);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(buf.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(buf.nrm, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(buf.col, 3));
  geo.setIndex(buf.idx);
  geo.computeBoundingSphere();

  const mat = new THREE.MeshStandardMaterial({
    name: 'MAT_Stage10_PerimeterBridgeRing',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.40,
    metalness: 0.10,
    emissive: 0x3b2f18,
    emissiveIntensity: 0.14,
    envMapIntensity: 0.72,
    fog: true,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Stage10_PerimeterBridgeRing';
  mesh.frustumCulled = false;
  return mesh;
}

// ============================================================================
// 8 ANIMATED HORIZON MOUNTAIN WATERFALLS + PLUNGE MIST + WAKES (1 MERGED DRAW)
// Exact Classic NJ waterfallBearing(panel, x) scaled to R_PANO = 2320m
// ============================================================================
function buildHorizonWaterfallsMesh(seaY, noiseTex, directOutputChunk) {
  const waterfallBearing = (panel, x) => ((panel + (x / 1086 - 0.08) / 0.92) / 3 - 0.147) * TAU;
  const falls = [
    [0, 202, 208, 191, 270, 31, 1],
    [0, 785, 765, 222, 270, 43, 1],
    [1, 928, 921, 215, 253, 20, 1],
    [1, 1029, 1032, 181, 204, 13, 0],
    [2, 105, 109, 153, 207, 19, 0],
    [2, 154, 159, 173, 229, 14, 0],
    [2, 200, 203, 211, 244, 9, 0],
    [2, 125, 129, 229, 254, 19, 0],
  ];

  const fans = [];
  for (const [panel, lip, foot, y0, y1, w, sea] of falls) {
    const base = sea ? 0 : ((269.69 - y1) * 660 / 362) * PANO_SCALE;
    const height = ((y1 - y0) * 660 / 362) * PANO_SCALE;
    for (let mode = 0; mode < (sea ? 3 : 2); mode++) {
      const g = new THREE.PlaneGeometry(1, 1, 10, mode === 0 ? 14 : 5);
      const pos = g.attributes.position;
      const uv = g.attributes.uv;
      const cascade = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        const x = uv.getX(i) * 2 - 1;
        const v = 1 - uv.getY(i);
        let r = R_PANO - 6.0;
        let y = base;
        let px = foot;
        if (mode === 0) {
          const t = v * v * 0.84 + v * 0.16;
          px = lip + (foot - lip) * v + x * w * (0.50 + 0.18 * t);
          r -= (v * (sea ? 22 : 7) + 3 * (1 - x * x) * v) * PANO_SCALE;
          y += height * (1 - t) - Math.abs(x) * 2.2 * PANO_SCALE;
        } else if (mode === 1) {
          px += x * w * 1.20;
          r -= (sea ? 34 : 10) * PANO_SCALE;
          y += (1 - v) * Math.min(54 * PANO_SCALE, height * 0.48);
        } else {
          px += x * w * 1.55;
          r -= (20 + v * 85) * PANO_SCALE;
          y += 0.35;
        }
        const a = waterfallBearing(panel, px);
        pos.setXYZ(i, CITY_CX + r * Math.sin(a), seaY + y, CITY_CZ + r * Math.cos(a));
        cascade[2 * i] = mode;
        cascade[2 * i + 1] = lip * 0.173;
      }
      g.setAttribute('cascade', new THREE.BufferAttribute(cascade, 2));
      fans.push(g);
    }
  }

  const mergedGeo = mergeGeosWithAttr(fans, 'cascade');
  const uniforms = {
    uNoise: { value: noiseTex },
    uTime: { value: 0 },
    uNightMix: { value: 0 },
    uTint: { value: new THREE.Vector3(1.0, 1.0, 1.0) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    fog: false,
    vertexShader: `
      attribute vec2 cascade;
      varying vec2 vUvFall;
      varying vec2 vKind;
      void main() {
        vUvFall = vec2(uv.x, 1.0 - uv.y);
        vKind = cascade;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uNoise;
      uniform float uTime;
      uniform float uNightMix;
      uniform vec3 uTint;
      varying vec2 vUvFall;
      varying vec2 vKind;
      void main() {
        float x = 2.0 * vUvFall.x - 1.0;
        float v = vUvFall.y;
        float t = uTime;
        float seed = vKind.y;
        vec3 ice = mix(vec3(0.58, 0.88, 0.98), vec3(0.30, 0.56, 0.86), uNightMix);
        vec3 white = mix(vec3(1.00, 0.99, 0.96), vec3(0.68, 0.84, 1.0), uNightMix);
        vec3 col;
        float a;
        if (vKind.x < 0.5) {
          float u = x + 0.02 * sin(seed + 16.0 * v + t * 2.0) * v;
          vec2 q = vec2(u * 0.055 + fract(seed), v * 0.047 - t * 0.015);
          vec3 run = texture2D(uNoise, q).rgb;
          vec2 spray = texture2D(uNoise, q * vec2(2.7, 2.1) + vec2(0.0, t * 0.004)).rg;
          float flutes = 0.5 + 0.5 * cos(u * 21.0 + seed + sin(u * 8.0) + run.x * 0.82);
          float edge = 1.0 - smoothstep(0.56, 1.0, abs(u) + 0.18 * (spray.y - 0.5));
          float current = run.r * 0.55 + spray.r * 0.24 + flutes * 0.21;
          col = mix(vec3(0.28, 0.64, 0.82), white, smoothstep(0.18, 0.80, current));
          col += mix(vec3(0.32, 0.22, 0.08), vec3(0.12, 0.24, 0.36), uNightMix) * smoothstep(0.68, 0.92, current);
          float veil = smoothstep(0.0, 0.09, v) * (1.0 - smoothstep(0.88, 1.0, v));
          a = edge * veil * (0.45 + 0.50 * current);
          col += ice * pow(max(v, 0.0001), 4.0) * 0.18;
        } else if (vKind.x < 1.5) {
          vec3 billow = texture2D(uNoise, vUvFall * 0.036 + vec2(seed * 0.03, t * 0.0028)).rgb;
          float bank = 1.0 - smoothstep(0.08, 0.96, length(vec2(x, 1.0 - v)) + 0.19 * (billow.r - 0.5));
          col = mix(ice, white, billow.g);
          a = bank * (0.32 + 0.38 * billow.b);
        } else {
          float n = texture2D(uNoise, vUvFall * 0.062 - vec2(0.0, t * 0.004)).r;
          float d = length(vec2(x, v)) + 0.08 * (n - 0.5);
          float rings = 0.5 + 0.5 * cos(d * 56.0 - t * 3.4);
          col = mix(ice, white, n);
          a = (1.0 - smoothstep(0.45, 0.98, d)) * smoothstep(0.0, 0.095, v) * (0.34 + 0.30 * rings);
        }
        col *= uTint;
        if (a < 0.01) discard;
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), clamp(a, 0.0, 0.92));
        ${directOutputChunk}
      }
    `,
  });

  const mesh = new THREE.Mesh(mergedGeo, mat);
  mesh.name = 'Stage10_HorizonWaterfalls_Animated';
  mesh.renderOrder = -8;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

export function installStage10SkyHorizon({
  scene,
  camera,
  renderer,
  waterSystem,
  hudSystem,
  quality,
  reducedMotion,
  onToast,
}) {
  const isMobileSafe = Boolean(quality?.mobileSafe);
  const directOutputChunk = isMobileSafe
    ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>'
    : '';
  const seaY = waterSystem?.seaMesh?.position?.y ?? -21.94;

  // 1. Load Astra's 3-panel stitched panoramic plates + 16-bit crest matte + noise + celestial atlas
  const texLoader = new THREE.TextureLoader();
  let panoLoadedCount = 0;
  function loadCoastPlate(name) {
    const tex = texLoader.load(`assets/horizon/${name}.webp`, () => {
      panoLoadedCount++;
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    return tex;
  }

  const westTex = loadCoastPlate('306f');
  const eastTex = loadCoastPlate('9553');
  const northTex = loadCoastPlate('9f0f');
  const skylineHiTex = decodeCrestTexture(SKYLINE_HI_B64, 2172);
  const skylineLoTex = decodeCrestTexture(SKYLINE_LO_B64, 2172);
  const noiseTex = buildNoiseTexture();
  const dayAtlasTex = buildCelestialAtlas(isMobileSafe);

  const SUN_DIR = waterSystem?.SUN_DIR?.clone?.() || new THREE.Vector3(0.42, 0.31, -0.85).normalize();
  const PLANET_DIR = waterSystem?.PLANET_DIR?.clone?.() || new THREE.Vector3(-0.65, 0.35, -0.67).normalize();

  // Shared GLSL chunk for 3-panel stitched horizon & 16-bit crest matte (exact Classic NJ math)
  const COAST_GLSL = `
    uniform sampler2D uWest;
    uniform sampler2D uEast;
    uniform sampler2D uNorth;
    uniform sampler2D uSkylineHi;
    uniform sampler2D uSkylineLo;

    float crestSample(float ix, float ch) {
      vec2 uv = vec2((ix + 0.5) / 2172.0, 0.5);
      vec4 h = texture2D(uSkylineHi, uv);
      vec4 l = texture2D(uSkylineLo, uv);
      float hi = ch < 0.5 ? h.r : (ch < 1.5 ? h.g : h.b);
      float lo = ch < 0.5 ? l.r : (ch < 1.5 ? l.g : l.b);
      return (floor(hi * 255.0 + 0.5) * 256.0 + floor(lo * 255.0 + 0.5)) / 65535.0 * 512.0;
    }

    float crest(vec2 uv, float ch) {
      float x = clamp(uv.x, 0.0, 1.0) * 2172.0 - 0.5;
      float i0 = floor(x);
      return mix(
        crestSample(clamp(i0, 0.0, 2171.0), ch),
        crestSample(clamp(i0 + 1.0, 0.0, 2171.0), ch),
        clamp(x - i0, 0.0, 1.0)
      );
    }

    float skyH(vec2 p) {
      float a = fract(atan(p.x, p.y) / 6.2831853 + 0.147) * 3.0;
      float x = 0.08 + 0.92 * fract(a);
      float b = smoothstep(0.92, 1.0, x);
      vec2 s = vec2(x, 0.5);
      vec2 t = vec2(x - 0.92, 0.5);
      float off = 31.02;
      if (a < 1.0) return mix(crest(s, 0.0), crest(t, 1.0) - off, b);
      if (a < 2.0) return mix(crest(s, 1.0) - off, crest(t, 2.0), b);
      return mix(crest(s, 2.0), crest(t, 0.0), b);
    }

    vec3 shoreColor(vec2 p, float hClassic) {
      float a = fract(atan(p.x, p.y) / 6.2831853 + 0.147) * 3.0;
      float x = 0.08 + 0.92 * fract(a);
      float b = smoothstep(0.92, 1.0, x);
      float v = clamp(hClassic / 660.0, -0.25, 0.74);
      vec2 s = vec2(x, clamp(v + 0.255, 0.002, 0.998));
      vec2 t = vec2(x - 0.92, clamp(v + 0.255, 0.002, 0.998));
      if (a < 1.0) return mix(texture2D(uWest, s).rgb, texture2D(uEast, vec2(t.x, clamp(t.y + 0.047, 0.002, 0.998))).rgb, b);
      if (a < 2.0) return mix(texture2D(uEast, vec2(s.x, clamp(s.y + 0.047, 0.002, 0.998))).rgb, texture2D(uNorth, t).rgb, b);
      return mix(texture2D(uNorth, s).rgb, texture2D(uWest, t).rgb, b);
    }
  `;

  // 2. UPGRADE CELESTIAL SKY DOME IN-PLACE (0 net draws!)
  const skyUniforms = {
    uTime: { value: 0 },
    uDayAtlas: { value: dayAtlasTex },
    uSunDir: { value: SUN_DIR.clone() },
    uPlanetDir: { value: PLANET_DIR.clone() },
    uZenC: { value: new THREE.Vector3(...REALM_PROFILES.pearl.zenC) },
    uMidC: { value: new THREE.Vector3(...REALM_PROFILES.pearl.midC) },
    uHorC: { value: new THREE.Vector3(...REALM_PROFILES.pearl.horC) },
    uAurA: { value: new THREE.Vector3(...REALM_PROFILES.pearl.aurA) },
    uAurB: { value: new THREE.Vector3(...REALM_PROFILES.pearl.aurB) },
    uAurAmp: { value: REALM_PROFILES.pearl.aurAmp },
    uAurMode: { value: REALM_PROFILES.pearl.aurMode },
    uStarAmp: { value: REALM_PROFILES.pearl.starAmp },
    uPlanetAlpha: { value: REALM_PROFILES.pearl.planetAlpha },
    uCloudLit: { value: new THREE.Vector3(...REALM_PROFILES.pearl.cloudLit) },
    uCloudShade: { value: new THREE.Vector3(...REALM_PROFILES.pearl.cloudShade) },
    uSunGlow: { value: new THREE.Vector3(...REALM_PROFILES.pearl.sunGlow) },
    uNightMix: { value: 0.0 },
    uMobileSafe: { value: isMobileSafe ? 1.0 : 0.0 },
  };

  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthTest: true,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        vec4 clip = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.0);
        gl_Position = vec4(clip.xy, clip.w * 0.99995, clip.w);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform sampler2D uDayAtlas;
      uniform vec3 uSunDir;
      uniform vec3 uPlanetDir;
      uniform vec3 uZenC;
      uniform vec3 uMidC;
      uniform vec3 uHorC;
      uniform vec3 uAurA;
      uniform vec3 uAurB;
      uniform float uAurAmp;
      uniform float uAurMode;
      uniform float uStarAmp;
      uniform float uPlanetAlpha;
      uniform vec3 uCloudLit;
      uniform vec3 uCloudShade;
      uniform vec3 uSunGlow;
      uniform float uNightMix;
      uniform float uMobileSafe;
      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.52;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += a * vnoise(p);
          p = rot * p * 2.03 + vec2(1.7, 9.2);
          a *= 0.50;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);
        float sunCos = max(dot(dir, uSunDir), 0.0);
        float scSafe = max(sunCos, 0.0001);

        // 1. Luminous heavenly sky gradient
        vec3 col = mix(uHorC, uMidC, smoothstep(0.0, 0.32, h));
        col = mix(col, uZenC, smoothstep(0.24, 0.92, h));
        col = mix(col, mix(uHorC, uMidC, 0.30), smoothstep(0.0, -0.18, dir.y));

        // 2. Soft celestial glory / moonlit aura
        float sunWide = pow(scSafe, 2.6);
        float sunAura = pow(scSafe, 9.0);
        float sunCorona = pow(scSafe, 28.0);
        float sunScale = mix(1.0, 0.42, uNightMix);
        col += uSunGlow * (sunWide * 0.12 + sunAura * 0.22 + sunCorona * 0.24) * sunScale;

        // 3. Stereographic Stars, Constellations, Dual Spiral Galaxies & Silk Aurora Ribbons
        if (h > 0.04) {
          vec2 chart = dir.xz / (1.0 + h);
          float drift = 0.048 * sin(uTime * 0.018);
          float cd = cos(drift), sd = sin(drift);
          chart = mat2(cd, sd, -sd, cd) * chart;
          float starHaze = smoothstep(mix(0.14, 0.05, uNightMix), mix(0.42, 0.22, uNightMix), h);
          vec3 stars = texture2D(uDayAtlas, chart * 0.5 + 0.5).rgb;
          vec3 starDetail = stars * (0.58 + 1.25 * stars.g) * uStarAmp * starHaze;

          // Primary celestial aurora curtain
          float curl = sin(5.7 * dir.x + 2.8 * dir.z + uTime * 0.053);
          float fold = sin(dir.z * 11.0 - dir.x * 4.0 + uTime * 0.062);
          float lat = h - 0.54 - 0.115 * curl - 0.052 * fold;
          float thread = dir.x * 0.76 - dir.z * 0.64 + 0.07 * fold + 0.08 * curl;
          float filaments = 0.72 + 0.22 * sin(thread * 64.0 + 4.0 * curl + uTime * 0.22)
                                 + 0.06 * sin(thread * 169.0 + uTime * 0.51);
          float veil = exp(-abs(lat) * 11.5) * (0.54 + 0.46 * filaments);
          vec3 silk = mix(uAurA, uAurB, smoothstep(-0.04, 0.21, lat));
          float baseHaze = smoothstep(0.11, 0.42, h);
          vec3 aurCol = baseHaze * silk * (veil * 0.46 + 0.28 * exp(-abs(lat + 0.055) * 58.0)) * filaments * uAurAmp;

          // Secondary sweeping horizon-to-zenith aurora veil
          if (uAurMode > 0.01) {
            float ph = uAurMode * 1.18;
            float w1 = sin(3.8 * dir.x + 2.4 * dir.z + ph + uTime * 0.048)
                     + 0.45 * sin(7.2 * dir.z - 5.1 * dir.x - ph * 0.7 + uTime * 0.071);
            float w2 = sin(4.6 * dir.z - 3.3 * dir.x + ph * 1.4 - uTime * 0.041)
                     + 0.40 * cos(8.8 * dir.x + 4.2 * dir.z + uTime * 0.064);
            float b1 = exp(-abs(h - 0.28 - 0.095 * w1) * 11.0);
            float b2 = exp(-abs(h - 0.46 - 0.085 * w2) * 9.5);
            float r1 = 0.62 + 0.38 * sin((dir.x * 0.82 + dir.z * 0.57) * 42.0 + 2.8 * w1 + uTime * 0.19);
            float r2 = 0.64 + 0.36 * sin((dir.z * 0.78 - dir.x * 0.62) * 56.0 + 2.2 * w2 - uTime * 0.16);
            float lowFade = smoothstep(0.08, 0.22, h);
            vec3 s1 = mix(uAurA, uAurB, 0.5 + 0.5 * sin(dir.x * 2.4 - dir.z * 2.1 + ph));
            vec3 s2 = mix(uAurB, uAurA, smoothstep(0.22, 0.62, h));
            aurCol += lowFade * (s1 * b1 * r1 + s2 * b2 * r2 * 0.72) * 0.32 * uAurAmp * clamp(uAurMode, 0.0, 1.0);
          }

          col += starDetail * mix(0.68, 1.15, uNightMix) + aurCol * mix(0.42, 0.78, uNightMix);
        }

        // 4. Ethereal Banded Celestial Planet
        float pZ = dot(dir, uPlanetDir);
        if (pZ > 0.90) {
          vec3 pRight = normalize(cross(vec3(0.0, 1.0, 0.0), uPlanetDir));
          vec3 pUp = normalize(cross(uPlanetDir, pRight));
          vec2 pv = vec2(dot(dir, pRight), dot(dir, pUp)) / (pZ * 0.148);
          float pr = length(pv);
          float halo = exp(-max(pr - 0.92, 0.0) * 3.2) * (1.0 - smoothstep(1.02, 1.58, pr));
          col += mix(uSunGlow, vec3(0.76, 0.84, 1.0), 0.50) * halo * 0.20 * uPlanetAlpha;
          if (pr < 1.02) {
            float nz = sqrt(max(0.0, 1.0 - min(pr * pr, 1.0)));
            vec3 pN = normalize(vec3(pv, nz));
            vec2 sp = pv * vec2(2.2, 3.8);
            float warp = fbm(sp * 0.9 + vec2(0.8, -0.5));
            float band = 0.5 + 0.5 * sin((pv.y * 0.94 - pv.x * 0.34 + warp * 0.18) * 14.0);
            vec3 litAtm = mix(vec3(0.98, 0.93, 0.80), vec3(0.76, 0.84, 0.98), uNightMix * 0.55);
            vec3 midAtm = mix(vec3(0.74, 0.78, 0.90), vec3(0.32, 0.44, 0.68), uNightMix);
            vec3 darkAtm = mix(vec3(0.42, 0.52, 0.76), vec3(0.08, 0.14, 0.28), uNightMix);
            vec3 baseDisc = mix(midAtm, litAtm, smoothstep(0.22, 0.82, band));
            vec3 sunLoc = normalize(vec3(dot(uSunDir, pRight), dot(uSunDir, pUp), max(dot(uSunDir, uPlanetDir), 0.12)));
            float lit = smoothstep(-0.35, 0.85, dot(pN, sunLoc));
            vec3 globe = mix(darkAtm, baseDisc, 0.24 + 0.76 * lit);
            globe += mix(vec3(0.66, 0.80, 1.0), vec3(1.0, 0.93, 0.74), lit) * pow(1.0 - nz, 2.4) * 0.26;
            float edge = 1.0 - smoothstep(0.968, 1.010, pr);
            col = mix(col, globe, mix(0.45, 0.84, lit) * uPlanetAlpha * edge);
          }
        }

        // 5. Layered Soft Sunlit / Moonlit Clouds
        if (dir.y > 0.05) {
          float proj = 1.0 / (dir.y + 0.18);
          vec2 drift = vec2(uTime * 0.000034, -uTime * 0.000015);
          vec2 uvC = dir.xz * proj * 0.92 + drift;
          float w = fbm(uvC * 0.72 - drift * 1.3);
          float f = fbm(uvC + vec2(w * 0.52, -w * 0.36));
          float mask = smoothstep(0.07, 0.20, h) * (1.0 - smoothstep(0.56, 0.78, h));
          float cov = smoothstep(0.46, 0.74, f);
          vec3 cCol = mix(uCloudShade, uCloudLit, smoothstep(0.42, 0.78, f));
          cCol += uSunGlow * pow(scSafe, 3.2) * 0.18 * mix(1.0, 0.35, uNightMix);
          col = mix(col, clamp(cCol, 0.0, 0.98), cov * mask * mix(0.52, 0.26, uNightMix));
        }

        // 6. Subtle dither to eliminate banding
        float dither = (hash21(gl_FragCoord.xy) + hash21(gl_FragCoord.xy + vec2(17.3, 9.1)) - 1.0) * (1.5 / 255.0);
        col = clamp(col + vec3(dither), 0.0, 1.0);
        gl_FragColor = vec4(col, 1.0);
        ${directOutputChunk}
      }
    `,
  });

  if (waterSystem?.skyDome) {
    waterSystem.skyDome.material?.dispose?.();
    waterSystem.skyDome.material = skyMat;
    waterSystem.skyDome.renderOrder = -100;
  }

  // 3. UPGRADE 360° STITCHED PANORAMA CYLINDER IN-PLACE (0 net draws!)
  const panoUniforms = {
    uWest: { value: westTex },
    uEast: { value: eastTex },
    uNorth: { value: northTex },
    uSkylineHi: { value: skylineHiTex },
    uSkylineLo: { value: skylineLoTex },
    uTint: { value: new THREE.Vector3(...REALM_PROFILES.pearl.panoTint) },
    uHorC: { value: new THREE.Vector3(...REALM_PROFILES.pearl.horC) },
    uNightMix: { value: 0.0 },
    uSeaY: { value: seaY },
    uPanoScale: { value: PANO_SCALE },
  };

  const panoMat = new THREE.ShaderMaterial({
    uniforms: panoUniforms,
    side: THREE.BackSide,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWp;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWp = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: `
      ${COAST_GLSL}
      uniform vec3 uTint;
      uniform vec3 uHorC;
      uniform float uNightMix;
      uniform float uSeaY;
      uniform float uPanoScale;
      varying vec3 vWp;
      void main() {
        vec2 rel = vec2(vWp.x - ${CITY_CX.toFixed(1)}, vWp.z - ${CITY_CZ.toFixed(1)});
        float hClassic = (vWp.y - uSeaY) / uPanoScale;
        float hs = clamp(skyH(rel), 65.0, 446.0);
        float a = 1.0 - smoothstep(hs - 3.5, hs + 2.5, hClassic);
        a *= 1.0 - smoothstep(436.0, 446.0, hClassic);
        if (a < 0.01) discard;
        vec3 col = shoreColor(rel, hClassic);

        // Day/Night & Sky Realm atmospheric grading:
        // In Night mode, alpine peaks become moonlit sapphire-silver while warm
        // terraced cities & palace spires along the lower foothills emit warm golden light!
        vec3 graded = col * uTint;
        if (uNightMix > 0.01) {
          float lum = dot(col, vec3(0.299, 0.587, 0.114));
          float warmMask = smoothstep(0.02, 0.16, col.r - col.b) * smoothstep(0.42, 0.82, lum);
          float cityBand = 1.0 - smoothstep(95.0, 215.0, hClassic);
          float cityGlow = warmMask * cityBand;
          vec3 moonPeak = mix(vec3(0.05, 0.10, 0.22), col * vec3(0.38, 0.52, 0.80), 0.72);
          vec3 nightCol = moonPeak + vec3(0.95, 0.74, 0.34) * cityGlow * 0.62;
          graded = mix(graded, nightCol, uNightMix);
        }
        // Subtle aerial horizon kiss near the sea line so water & foothills fuse cleanly
        float mistBand = 1.0 - smoothstep(0.0, 48.0, hClassic);
        graded = mix(graded, uHorC, mistBand * mix(0.14, 0.18, uNightMix));
        gl_FragColor = vec4(clamp(graded, 0.0, 1.0), a);
        ${directOutputChunk}
      }
    `,
  });

  if (waterSystem?.panoRingMesh) {
    waterSystem.panoRingMesh.geometry?.dispose?.();
    waterSystem.panoRingMesh.geometry = new THREE.CylinderGeometry(R_PANO, R_PANO, PANO_H, isMobileSafe ? 128 : 192, 1, true);
    waterSystem.panoRingMesh.position.set(CITY_CX, seaY + PANO_H * 0.5 - 6.0, CITY_CZ);
    waterSystem.panoRingMesh.material?.dispose?.();
    waterSystem.panoRingMesh.material = panoMat;
    waterSystem.panoRingMesh.renderOrder = -10;
    waterSystem.panoRingMesh.visible = true;
  }

  // 4. UPGRADE SEA OF GLASS REFLECTIONS IN-PLACE (0 net draws!)
  const seaUniforms = {
    uTime: { value: 0 },
    uNoise: { value: noiseTex },
    uWest: { value: westTex },
    uEast: { value: eastTex },
    uNorth: { value: northTex },
    uSkylineHi: { value: skylineHiTex },
    uSkylineLo: { value: skylineLoTex },
    uSeaHor: { value: new THREE.Vector3(...REALM_PROFILES.pearl.seaHor) },
    uSeaZen: { value: new THREE.Vector3(...REALM_PROFILES.pearl.seaZen) },
    uSeaAur: { value: new THREE.Vector3(...REALM_PROFILES.pearl.seaAur) },
    uSunGlow: { value: new THREE.Vector3(...REALM_PROFILES.pearl.sunGlow) },
    uSunDir: { value: SUN_DIR.clone() },
    uPanoTint: { value: new THREE.Vector3(...REALM_PROFILES.pearl.panoTint) },
    uNightMix: { value: 0.0 },
    uPanoScale: { value: PANO_SCALE },
  };

  const seaMat = new THREE.ShaderMaterial({
    uniforms: seaUniforms,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 vWp;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWp = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: `
      ${COAST_GLSL}
      uniform float uTime;
      uniform sampler2D uNoise;
      uniform vec3 uSeaHor;
      uniform vec3 uSeaZen;
      uniform vec3 uSeaAur;
      uniform vec3 uSunGlow;
      uniform vec3 uSunDir;
      uniform vec3 uPanoTint;
      uniform float uNightMix;
      uniform float uPanoScale;
      varying vec3 vWp;

      void main() {
        vec2 p = vec2(vWp.x - ${CITY_CX.toFixed(1)}, vWp.z - ${CITY_CZ.toFixed(1)});
        float t = uTime;
        vec3 eye = normalize(cameraPosition - vWp);
        vec2 d = normalize(-eye.xz + vec2(0.00001));

        // Ray-cylinder intersection with R_PANO = 2320m for exact 3-panel panorama reflection
        float proj = dot(p, d);
        float R2 = ${(R_PANO * R_PANO).toFixed(1)};
        float ray = sqrt(max(0.0, proj * proj + R2 - dot(p, p))) - proj;
        float hWorld = ray * abs(eye.y) / max(0.001, length(eye.xz));
        float hClassic = hWorld / uPanoScale;

        // Multi-octave animated ripple distortion (Classic NJ liquid-glass sheen)
        vec2 drift = t * vec2(0.0011, 0.00082);
        vec2 swell0 = texture2D(uNoise, p * 0.00018 + drift * 0.15).rg - 0.5;
        vec2 q = p + swell0 * 4.5;
        vec2 rolls = texture2D(uNoise, q * vec2(0.0013, 0.0023) + drift).rg - 0.5;
        vec2 fine = texture2D(uNoise, q.yx * vec2(0.012, 0.0055) - drift * 2.8).rg - 0.5;
        vec2 waves = rolls * 2.0 + fine * 2.8 + swell0 * 0.45;
        vec2 dist = waves * min(1.0, max(0.0, ray * 0.012));

        vec2 hitXZ = p + d * ray + dist * 14.0;
        float hs = clamp(skyH(hitXZ), 65.0, 446.0);
        float hSample = max(0.1, hClassic + dist.y * 12.0);
        vec3 panoRefl = shoreColor(hitXZ, hSample) * uPanoTint;
        if (uNightMix > 0.01) {
          float lum = dot(panoRefl, vec3(0.299, 0.587, 0.114));
          float warm = smoothstep(0.02, 0.15, panoRefl.r - panoRefl.b) * smoothstep(0.35, 0.80, lum);
          float band = 1.0 - smoothstep(95.0, 215.0, hSample);
          vec3 moonRefl = mix(vec3(0.04, 0.09, 0.20), panoRefl * vec3(0.40, 0.54, 0.82), 0.72)
                        + vec3(0.95, 0.74, 0.34) * warm * band * 0.65;
          panoRefl = mix(panoRefl, moonRefl, uNightMix);
        }

        // Sky & aurora reflection above the 16-bit panorama crest
        vec3 skyRefl = mix(uSeaHor, uSeaZen, smoothstep(85.0, 460.0, hClassic));
        skyRefl += uSeaAur * (0.45 + 0.55 * sin(p.x * 0.006 + p.y * 0.005 + t * 0.18)) * smoothstep(70.0, 340.0, hClassic);
        float aboveCrest = smoothstep(hs - 12.0, hs + 38.0, hClassic);
        vec3 reflected = mix(panoRefl, skyRefl, aboveCrest);

        // Rich turquoise-sapphire Crystal Sea water body with coastal shallows
        float rCity = length(p);
        float nearCity = 1.0 - smoothstep(295.0, 520.0, rCity);
        float nearOuter = smoothstep(880.0, 1080.0, rCity) * (1.0 - smoothstep(1380.0, 1750.0, rCity));
        float shallow = clamp(max(nearCity, nearOuter * 0.72), 0.0, 1.0);

        vec2 bank = texture2D(uNoise, p * 0.000048 + swell0 * 0.003).rg;
        float shoal = smoothstep(0.21, 0.81, 0.73 * bank.r + 0.27 * bank.g);
        vec3 deepBody = mix(vec3(0.03, 0.16, 0.34), vec3(0.015, 0.055, 0.15), uNightMix);
        vec3 midBody  = mix(vec3(0.06, 0.44, 0.60), vec3(0.03, 0.16, 0.32), uNightMix);
        vec3 shBody   = mix(vec3(0.18, 0.74, 0.78), vec3(0.06, 0.28, 0.44), uNightMix);
        vec3 water = mix(deepBody, midBody, shoal * 0.72 + shallow * 0.28);
        water = mix(water, shBody, shallow * (0.24 + 0.50 * shoal));

        // Subtle caustic lace near shallow shorelines
        float range = length(cameraPosition - vWp);
        vec2 flow = texture2D(uNoise, q * 0.0018 + rolls * 0.0016 - drift * 0.42).ba - 0.5;
        vec2 silk = abs(flow + 0.34 * rolls);
        float caustic = 1.0 - smoothstep(0.002, 0.062, min(silk.x, silk.y));
        float focus = (1.0 - smoothstep(40.0, 320.0, range)) * (0.22 + 0.78 * shallow);
        water += mix(vec3(0.26, 0.62, 0.68), vec3(0.10, 0.32, 0.52), uNightMix) * focus * caustic * 0.38;

        // Balanced Fresnel so mirror reflection of mountains & cities shines across the glass
        float glancing = pow(max(1.0 - abs(eye.y), 0.0001), 2.5);
        float fresnel = clamp(0.18 + 0.72 * glancing + 0.03 * waves.y, 0.16, 0.90);
        vec3 c = mix(water, reflected, fresnel);

        // Sunlit gold / moonlit silver specular path across ripples
        vec3 N = normalize(vec3(0.036 * waves.x, 1.0, 0.036 * waves.y));
        vec3 H = normalize(uSunDir + eye);
        float ndh = max(dot(N, H), 0.0001);
        float specTight = pow(ndh, 160.0);
        float specPath = pow(ndh, 24.0);
        vec3 specCol = mix(vec3(1.0, 0.90, 0.68), vec3(0.76, 0.88, 1.0), uNightMix);
        c += specCol * (specPath * 0.24 + specTight * 0.58);

        // Distant horizon atmospheric fuse
        float distFade = smoothstep(1850.0, 2750.0, range);
        c = mix(c, uSeaHor, distFade * 0.42);

        gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
        ${directOutputChunk}
      }
    `,
  });

  if (waterSystem?.seaMesh) {
    waterSystem.seaMesh.material?.dispose?.();
    waterSystem.seaMesh.material = seaMat;
  }

  // 5. ADD 8 ANIMATED HORIZON WATERFALLS (1 draw) & PERIMETER BRIDGE RING (1 draw)
  const wfObj = buildHorizonWaterfallsMesh(seaY, noiseTex, directOutputChunk);
  scene.add(wfObj.mesh);

  const perimeterRing = buildPerimeterBridgeRingMesh(seaY, isMobileSafe);
  scene.add(perimeterRing);

  // 6. RETIRE FLAT LOW-POLY SkyRebuild_FarShore3D & SkyRebuild_Stars (frees 2 draws -> NET +0!)
  function suppressLegacyHorizon() {
    const farShore = scene.getObjectByName('SkyRebuild_FarShore3D');
    if (farShore) farShore.visible = false;
    const oldStars = scene.getObjectByName('SkyRebuild_Stars');
    if (oldStars) oldStars.visible = false;
  }
  suppressLegacyHorizon();

  // 7. HOOK SKY REALMS + ADD STARLIT NIGHT SANCTUARY + DAY/NIGHT QUICK TOGGLE
  let activeRealm = 'pearl';
  let lastDayRealm = 'pearl';

  // Find scene lights so Night mode grades lighting smoothly
  const dirLights = [];
  let hemiLight = null;
  scene.traverse((o) => {
    if (o.isDirectionalLight) dirLights.push(o);
    else if (o.isHemisphereLight && !hemiLight) hemiLight = o;
  });

  function applyStage10Realm(realmId) {
    const key = realmId === 'emerald' ? 'amethyst' : (REALM_PROFILES[realmId] ? realmId : 'pearl');
    const p = REALM_PROFILES[key];
    activeRealm = key;
    if (!p.isNight) lastDayRealm = key;

    skyUniforms.uZenC.value.set(...p.zenC);
    skyUniforms.uMidC.value.set(...p.midC);
    skyUniforms.uHorC.value.set(...p.horC);
    skyUniforms.uAurA.value.set(...p.aurA);
    skyUniforms.uAurB.value.set(...p.aurB);
    skyUniforms.uAurAmp.value = p.aurAmp;
    skyUniforms.uAurMode.value = p.aurMode;
    skyUniforms.uStarAmp.value = reducedMotion ? p.starAmp * 0.7 : p.starAmp;
    skyUniforms.uPlanetAlpha.value = p.planetAlpha;
    skyUniforms.uCloudLit.value.set(...p.cloudLit);
    skyUniforms.uCloudShade.value.set(...p.cloudShade);
    skyUniforms.uSunGlow.value.set(...p.sunGlow);
    skyUniforms.uNightMix.value = p.nightMix;

    panoUniforms.uTint.value.set(...p.panoTint);
    panoUniforms.uHorC.value.set(...p.horC);
    panoUniforms.uNightMix.value = p.nightMix;

    seaUniforms.uSeaHor.value.set(...p.seaHor);
    seaUniforms.uSeaZen.value.set(...p.seaZen);
    seaUniforms.uSeaAur.value.set(...p.seaAur);
    seaUniforms.uSunGlow.value.set(...p.sunGlow);
    seaUniforms.uPanoTint.value.set(...p.panoTint);
    seaUniforms.uNightMix.value = p.nightMix;

    wfObj.uniforms.uNightMix.value = p.nightMix;
    wfObj.uniforms.uTint.value.set(...p.panoTint);

    if (perimeterRing.material) {
      perimeterRing.material.emissiveIntensity = p.isNight ? 0.34 : 0.14;
    }

    if (dirLights[0]) {
      dirLights[0].color.setHex(p.sunColor);
      dirLights[0].intensity = p.sunIntensity;
    }
    if (dirLights[1]) {
      dirLights[1].color.setHex(p.rimColor);
      dirLights[1].intensity = p.rimIntensity;
    }
    if (hemiLight) {
      hemiLight.color.setHex(p.hemiSky);
      hemiLight.groundColor.setHex(p.hemiGround);
      hemiLight.intensity = p.hemiIntensity;
    }
    if (scene.fog) {
      scene.fog.color.setHex(p.fogColor);
      scene.fog.density = p.fogDensity;
    }
    if (renderer) {
      renderer.toneMappingExposure = p.isNight ? 0.92 : 1.02;
    }

    document.body.classList.toggle('nj-night-mode', p.isNight);
    const dnBtn = document.getElementById('dayNightToggleBtn');
    if (dnBtn) {
      dnBtn.setAttribute('aria-pressed', String(p.isNight));
      dnBtn.innerHTML = p.isNight ? '☀ Day' : '☾ Night';
      dnBtn.title = p.isNight ? 'Switch to Celestial Pearl Daylight' : 'Switch to Starlit Night Sanctuary';
    }
    document.querySelectorAll('#skyRealmMenu .realm-opt').forEach((el) => {
      el.classList.toggle('active', el.dataset.realm === key);
    });
    return p;
  }

  // Wrap waterSystem.applySkyRealm so every HUD / URL / API call routes cleanly through Stage 10!
  if (waterSystem) {
    if (waterSystem.SKY_REALMS && !waterSystem.SKY_REALMS.night) {
      waterSystem.SKY_REALMS.night = {
        id: 'night',
        label: 'Starlit Night Sanctuary',
        swatch: REALM_PROFILES.night.swatch,
      };
    }
    const origApply = waterSystem.applySkyRealm?.bind(waterSystem);
    waterSystem.applySkyRealm = (id) => {
      if (origApply && id !== 'night') {
        try { origApply(id); } catch {}
      }
      return applyStage10Realm(id);
    };
    waterSystem.getActiveRealm = () => activeRealm;
    waterSystem.getCurrentRealm = () => activeRealm;
  }

  // Inject Starlit Night Sanctuary into #skyRealmMenu & add Day/Night quick toggle button in HUD
  const realmMenu = document.getElementById('skyRealmMenu');
  if (realmMenu && !realmMenu.querySelector('[data-realm="night"]')) {
    const btn = document.createElement('button');
    btn.className = 'realm-opt';
    btn.dataset.realm = 'night';
    btn.innerHTML = `<span class="realm-dot" style="background:${REALM_PROFILES.night.swatch}"></span><span>Starlit Night Sanctuary</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.currentTarget?.blur?.();
      if (window.__CITY?.setThemeMode) {
        window.__CITY.setThemeMode('dark');
      } else {
        applyStage10Realm('night');
        onToast?.('Sky Realm: Starlit Night Sanctuary');
      }
      realmMenu.classList.add('hidden');
    });
    realmMenu.appendChild(btn);
  }

  // Unified Stage 9+10+11: Single master Light/Dark toggle lives at #hudThemeBtn (no duplicate #dayNightToggleBtn).

  // Respect URL ?realm= or ?sky= if provided, otherwise default to Celestial Pearl!
  const params = new URLSearchParams(window.location.search);
  const initialRealm = params.get('realm') || params.get('sky') || 'pearl';
  applyStage10Realm(initialRealm);

  function setMode(mode) {
    const m = String(mode || '').toLowerCase();
    if (m === 'night' || m === 'dark') return applyStage10Realm('night');
    return applyStage10Realm(lastDayRealm || 'pearl');
  }

  function update(elapsed) {
    suppressLegacyHorizon();
    const t = reducedMotion ? elapsed * 0.15 : elapsed;
    skyUniforms.uTime.value = t;
    seaUniforms.uTime.value = t;
    wfObj.uniforms.uTime.value = t;
  }

  function audit() {
    const farShore = scene.getObjectByName('SkyRebuild_FarShore3D');
    const oldStars = scene.getObjectByName('SkyRebuild_Stars');
    return {
      version: 'stage10-sky-horizon-v1',
      activeRealm,
      isNight: Boolean(REALM_PROFILES[activeRealm]?.isNight),
      panoPlatesLoaded: panoLoadedCount,
      panoRadiusM: R_PANO,
      panoVisible: Boolean(waterSystem?.panoRingMesh?.visible),
      waterfallsVisible: Boolean(wfObj.mesh.visible),
      waterfallCount: 8,
      perimeterRingVisible: Boolean(perimeterRing.visible),
      perimeterRingRadiusM: 1004.0,
      legacyFarShoreHidden: !farShore || !farShore.visible,
      legacyStarsHidden: !oldStars || !oldStars.visible,
      hasDayNightToggle: Boolean(document.getElementById('hudThemeBtn')),
      hasDuplicateDayNightBtn: Boolean(document.getElementById('dayNightToggleBtn')),
      hasNightRealmOption: Boolean(document.querySelector('#skyRealmMenu [data-realm="night"]')),
      realmCount: Object.keys(REALM_PROFILES).length,
      ok: Boolean(
        waterSystem?.panoRingMesh?.visible &&
        wfObj.mesh.visible &&
        perimeterRing.visible &&
        (!farShore || !farShore.visible) &&
        (!oldStars || !oldStars.visible) &&
        document.getElementById('hudThemeBtn') &&
        !document.getElementById('dayNightToggleBtn')
      ),
    };
  }

  return {
    update,
    audit,
    setMode,
    setRealm: applyStage10Realm,
    getActiveRealm: () => activeRealm,
    wfMesh: wfObj.mesh,
    perimeterRing,
  };
}
