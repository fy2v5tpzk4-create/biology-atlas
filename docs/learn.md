# Standard teaching experiments

The 45 bilingual quantitative investigations are in src/learnModels.js in syllabus order by topic. Each specifies input bounds, controls, output, principle and an explicit equation in the predict function. The same model is used for predictions and practical assessments. Experiments 1–8 concern cells and transport, 9–16 enzymes and nutrients, 17–27 plants and respiration, 28–33 human physiology, 34–39 inheritance, 40–45 ecology. They use parameter controls and a measurement plot. Listed apparatus describes the experiment and does not have to be assembled. Values are deterministic. The plot shows expected values, orange current state and navy measurements matched on the control. A line can interpolate between input steps. The table shows the latest 30 readings, while the report retains all. Automatic sampling steps across the input range at one point per simulation second (up to 11 readings). Time as an experimental variable refers to a separate model interval.

For custom protocols export or edit JSON. Model is the one-based index. Low and high must be aligned to the input grid. Fixed is the control value. The target must be reachable to within the nonnegative absolute tolerance. Reaching the target earns 100 points. Practice quizzes independently use 1% or 0.001 absolute tolerance, whichever is greater.

## Scope and limitations

Ideal geometric and conservation relationships are exact within their assumptions. Diffusion uses independent motion in one dimension, constant diffusivity and no boundaries. Potato tissue uses an illustrative bounded hyperbolic tangent equilibrium response in a fixed external reservoir with exponential relaxation. Enzyme models assume initial rates and constant substrate. Temperature, pH and inhibition are isolated factors. Colour, germination, tropism, exercise and homeostatic response curves are illustrative, with no instrument calibration or clinical meaning. They should be interpreted as comparisons, not empirical predictions. Irradiance assumes no losses. Gas volumes assume common temperature and pressure. The vapour-pressure deficit uses the FAO-56 saturation relation at equal leaf and air temperature.

Single-locus crosses assume disomic inheritance and equal segregation. The polygenic distribution counts independent increasing alleles, with all parents heterozygous. The chart shows all classes. The slider queries the first five. Selection acts on survival for one generation with no frequency dependent effects. Chi-square uses a fixed 3:1 null. Ecology exercises isolate parameters and do not represent coupled ecosystems. The diversity formula uses replacement. Oxygen demand assumes no replenishment.

## References

- Cambridge 0610 2026–28 https://www.cambridgeinternational.org/Images/697203-2026-2028-syllabus.pdf
- Cambridge 9700 2025–27 https://www.cambridgeinternational.org/Images/664560-2025-2027-syllabus.pdf
- OpenStax Biology 2e, chapters 5, 6, 12, 19, 30, 45 and 46 https://openstax.org/details/books/biology-2e
- FAO Irrigation and Drainage Paper 56, chapter 3, equation 11 https://www.fao.org/4/x0490e/x0490e07.htm

Run node --test tests/learn.js for boundary sweeps, numerical reference cases, enumeration of crosses, and custom protocol validation. These tests do not establish empirical validity.
